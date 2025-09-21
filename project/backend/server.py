from fastapi import FastAPI, APIRouter, File, UploadFile, Form, HTTPException, Query
from fastapi.responses import JSONResponse, StreamingResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
import io
import csv
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Dict, Any, Optional, Union
import uuid
from datetime import datetime, timezone
import json

# ML and document processing imports
from sentence_transformers import SentenceTransformer
import numpy as np
from sklearn.metrics.pairwise import cosine_similarity
from rapidfuzz import fuzz
import fitz  # PyMuPDF
from docx import Document
import pytesseract
from PIL import Image
import re

# Initialize ML model (will be loaded on startup)
model = None

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI(title="Resume Relevance API", description="Automated Resume Relevance Check System")

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Default curated skills list
DEFAULT_SKILLS = [
    "Python", "Java", "JavaScript", "C++", "C#", "React", "Angular", "Vue.js", "Node.js", "Express.js",
    "Django", "Flask", "Spring Boot", "HTML", "CSS", "SQL", "MySQL", "PostgreSQL", "MongoDB", "Redis",
    "Docker", "Kubernetes", "AWS", "Azure", "GCP", "Git", "Linux", "Machine Learning", "Data Science",
    "TensorFlow", "PyTorch", "Scikit-learn", "Pandas", "NumPy", "Matplotlib", "Selenium", "Jest",
    "JUnit", "REST API", "GraphQL", "Microservices", "CI/CD", "Jenkins", "GitHub Actions", "Agile",
    "Scrum", "Problem Solving", "Communication", "Leadership", "Team Work", "Project Management",
    "Critical Thinking", "Analytical Skills", "Time Management", "Adaptability", "Creativity"
]

# Define Models
class SkillList(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    skills: List[str]
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ResumeEvaluation(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    filename: str
    jd_title: str
    score: float
    verdict: str  # High/Medium/Low
    missing_skills: List[str]
    breakdown: Dict[str, float]  # hard, soft, fuzzy scores
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    raw_text: str

class EvaluationRequest(BaseModel):
    jd_text: str
    jd_title: str = "Job Description"

class EvaluationResult(BaseModel):
    filename: str
    score: float
    verdict: str
    missing_skills: List[str]
    breakdown: Dict[str, float]

class JobDescription(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    content: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

# Resume Parser Class
class ResumeParser:
    def __init__(self):
        pass
    
    def extract_text_from_pdf(self, file_content: bytes) -> str:
        """Extract text from PDF file"""
        try:
            doc = fitz.open(stream=file_content, filetype="pdf")
            text = ""
            for page in doc:
                text += page.get_text()
            doc.close()
            
            # If text is empty or very short, try OCR
            if len(text.strip()) < 100:
                try:
                    # Convert PDF to images and OCR
                    doc = fitz.open(stream=file_content, filetype="pdf")
                    full_text = ""
                    for page_num in range(len(doc)):
                        page = doc.load_page(page_num)
                        pix = page.get_pixmap()
                        img_data = pix.tobytes("png")
                        image = Image.open(io.BytesIO(img_data))
                        ocr_text = pytesseract.image_to_string(image)
                        full_text += ocr_text + "\n"
                    doc.close()
                    return full_text.strip()
                except Exception as e:
                    logging.warning(f"OCR failed: {e}, using extracted text")
                    
            return text.strip()
        except Exception as e:
            raise HTTPException(status_code=400, detail=f"Error processing PDF: {str(e)}")
    
    def extract_text_from_docx(self, file_content: bytes) -> str:
        """Extract text from DOCX file"""
        try:
            doc = Document(io.BytesIO(file_content))
            text = ""
            for paragraph in doc.paragraphs:
                text += paragraph.text + "\n"
            return text.strip()
        except Exception as e:
            raise HTTPException(status_code=400, detail=f"Error processing DOCX: {str(e)}")
    
    def parse_resume(self, file_content: bytes, filename: str) -> str:
        """Parse resume based on file extension"""
        file_ext = filename.lower().split('.')[-1]
        
        if file_ext == 'pdf':
            return self.extract_text_from_pdf(file_content)
        elif file_ext in ['docx', 'doc']:
            return self.extract_text_from_docx(file_content)
        elif file_ext == 'txt':
            return file_content.decode('utf-8')
        else:
            raise HTTPException(status_code=400, detail=f"Unsupported file format: {file_ext}")

# Resume Evaluator Class
class ResumeEvaluator:
    def __init__(self, model):
        self.model = model
        self.parser = ResumeParser()
        
    def extract_skills(self, text: str, skill_list: List[str]) -> List[str]:
        """Extract skills from text using fuzzy matching"""
        found_skills = []
        text_lower = text.lower()
        
        for skill in skill_list:
            skill_lower = skill.lower()
            # Direct match
            if skill_lower in text_lower:
                found_skills.append(skill)
            # Fuzzy match with threshold
            elif fuzz.partial_ratio(skill_lower, text_lower) > 85:
                found_skills.append(skill)
                
        return list(set(found_skills))
    
    def compute_semantic_similarity(self, text1: str, text2: str) -> float:
        """Compute semantic similarity using sentence transformers"""
        try:
            embeddings = self.model.encode([text1, text2])
            similarity = cosine_similarity([embeddings[0]], [embeddings[1]])[0][0]
            # Normalize from [-1, 1] to [0, 1]
            return (similarity + 1) / 2
        except Exception as e:
            logging.error(f"Error computing semantic similarity: {e}")
            return 0.0
    
    def compute_fuzzy_similarity(self, text1: str, text2: str) -> float:
        """Compute fuzzy string similarity"""
        return fuzz.partial_ratio(text1, text2) / 100.0
    
    async def evaluate_resume(self, resume_text: str, jd_text: str, skill_list: List[str]) -> Dict[str, Any]:
        """Evaluate a single resume against job description"""
        
        # Extract skills from both texts
        resume_skills = self.extract_skills(resume_text, skill_list)
        jd_skills = self.extract_skills(jd_text, skill_list)
        
        # Hard skills matching
        matching_skills = set(resume_skills) & set(jd_skills)
        hard_score = len(matching_skills) / len(jd_skills) if jd_skills else 0
        
        # Soft skills (semantic similarity)
        soft_score = self.compute_semantic_similarity(resume_text, jd_text)
        
        # Fuzzy matching
        fuzzy_score = self.compute_fuzzy_similarity(resume_text, jd_text)
        
        # Final weighted score
        final_score = (0.5 * hard_score + 0.4 * soft_score + 0.1 * fuzzy_score) * 100
        
        # Determine verdict
        if final_score >= 75:
            verdict = "High"
        elif final_score >= 50:
            verdict = "Medium"
        else:
            verdict = "Low"
        
        # Missing skills
        missing_skills = list(set(jd_skills) - set(resume_skills))
        
        return {
            "score": round(final_score, 2),
            "verdict": verdict,
            "missing_skills": missing_skills,
            "breakdown": {
                "hard": round(hard_score, 3),
                "soft": round(soft_score, 3),
                "fuzzy": round(fuzzy_score, 3)
            }
        }

# Initialize evaluator
evaluator = None

@app.on_event("startup")
async def startup_event():
    global model, evaluator
    logging.info("Loading sentence transformer model...")
    model = SentenceTransformer('all-MiniLM-L6-v2')
    evaluator = ResumeEvaluator(model)
    
    # Initialize skills collection if not exists
    skills_doc = await db.skills.find_one()
    if not skills_doc:
        skill_list = SkillList(skills=DEFAULT_SKILLS)
        await db.skills.insert_one(skill_list.dict())
    
    logging.info("Startup complete!")

# Routes
@api_router.get("/")
async def root():
    return {"message": "Resume Relevance API is running", "status": "healthy"}

@api_router.get("/skills", response_model=Dict[str, Any])
async def get_skills():
    """Get current curated skills list"""
    skills_doc = await db.skills.find_one()
    if not skills_doc:
        return {"skills": DEFAULT_SKILLS}
    return {"skills": skills_doc["skills"]}

@api_router.put("/skills")
async def update_skills(skills: List[str]):
    """Update curated skills list"""
    skill_list = SkillList(skills=skills)
    await db.skills.replace_one({}, skill_list.dict(), upsert=True)
    return {"message": "Skills updated successfully", "skills": skills}

@api_router.post("/parse-jd")
async def parse_job_description(file: UploadFile = File(...)):
    """Parse job description from uploaded file"""
    if not file.filename.lower().endswith(('.pdf', '.docx', '.txt')):
        raise HTTPException(status_code=400, detail="Only PDF, DOCX, and TXT files are supported")
    
    try:
        file_content = await file.read()
        parser = ResumeParser()
        text = parser.parse_resume(file_content, file.filename)
        
        # Save JD to database
        jd = JobDescription(title=file.filename, content=text)
        await db.job_descriptions.insert_one(jd.dict())
        
        return {"text": text, "filename": file.filename}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error parsing job description: {str(e)}")

@api_router.post("/evaluate")
async def evaluate_resumes(
    jd_text: str = Form(...),
    jd_title: str = Form("Job Description"),
    files: List[UploadFile] = File(...)
):
    """Evaluate multiple resumes against job description"""
    if not evaluator:
        raise HTTPException(status_code=500, detail="Evaluator not initialized")
    
    results = []
    
    # Get current skills list
    skills_doc = await db.skills.find_one()
    skill_list = skills_doc["skills"] if skills_doc else DEFAULT_SKILLS
    
    for file in files:
        try:
            # Validate file format
            if not file.filename.lower().endswith(('.pdf', '.docx', '.txt')):
                results.append({
                    "filename": file.filename,
                    "error": "Unsupported file format"
                })
                continue
            
            # Parse resume
            file_content = await file.read()
            resume_text = evaluator.parser.parse_resume(file_content, file.filename)
            
            # Evaluate resume
            evaluation = await evaluator.evaluate_resume(resume_text, jd_text, skill_list)
            
            # Prepare result
            result = EvaluationResult(
                filename=file.filename,
                score=evaluation["score"],
                verdict=evaluation["verdict"],
                missing_skills=evaluation["missing_skills"],
                breakdown=evaluation["breakdown"]
            )
            
            # Save to database
            eval_record = ResumeEvaluation(
                filename=file.filename,
                jd_title=jd_title,
                score=evaluation["score"],
                verdict=evaluation["verdict"],
                missing_skills=evaluation["missing_skills"],
                breakdown=evaluation["breakdown"],
                raw_text=resume_text
            )
            await db.evaluations.insert_one(eval_record.dict())
            
            results.append(result.dict())
            
        except Exception as e:
            logging.error(f"Error processing {file.filename}: {e}")
            results.append({
                "filename": file.filename,
                "error": str(e)
            })
    
    return {"results": results}

@api_router.get("/evaluations")
async def get_evaluations(
    score_min: Optional[float] = Query(None, ge=0, le=100),
    score_max: Optional[float] = Query(None, ge=0, le=100),
    verdict: Optional[str] = Query(None),
    jd_title: Optional[str] = Query(None),
    limit: int = Query(100, ge=1, le=1000)
):
    """Get previous evaluations with filters"""
    
    # Build filter query
    filter_query = {}
    if score_min is not None:
        filter_query["score"] = {"$gte": score_min}
    if score_max is not None:
        if "score" in filter_query:
            filter_query["score"]["$lte"] = score_max
        else:
            filter_query["score"] = {"$lte": score_max}
    if verdict:
        filter_query["verdict"] = verdict
    if jd_title:
        filter_query["jd_title"] = {"$regex": jd_title, "$options": "i"}
    
    # Get evaluations
    evaluations = await db.evaluations.find(filter_query).sort("timestamp", -1).limit(limit).to_list(limit)
    
    # Convert to response format
    results = []
    for eval_doc in evaluations:
        results.append({
            "id": eval_doc["id"],
            "filename": eval_doc["filename"],
            "jd_title": eval_doc["jd_title"],
            "score": eval_doc["score"],
            "verdict": eval_doc["verdict"],
            "missing_skills": eval_doc["missing_skills"],
            "breakdown": eval_doc["breakdown"],
            "timestamp": eval_doc["timestamp"]
        })
    
    return {"evaluations": results, "total": len(results)}

@api_router.get("/evaluation/{evaluation_id}")
async def get_evaluation_detail(evaluation_id: str):
    """Get detailed evaluation including raw text"""
    evaluation = await db.evaluations.find_one({"id": evaluation_id})
    if not evaluation:
        raise HTTPException(status_code=404, detail="Evaluation not found")
    
    return evaluation

@api_router.get("/export-csv")
async def export_evaluations_csv(
    score_min: Optional[float] = Query(None, ge=0, le=100),
    score_max: Optional[float] = Query(None, ge=0, le=100),
    verdict: Optional[str] = Query(None),
    jd_title: Optional[str] = Query(None)
):
    """Export filtered evaluations as CSV"""
    
    # Build filter query
    filter_query = {}
    if score_min is not None:
        filter_query["score"] = {"$gte": score_min}
    if score_max is not None:
        if "score" in filter_query:
            filter_query["score"]["$lte"] = score_max
        else:
            filter_query["score"] = {"$lte": score_max}
    if verdict:
        filter_query["verdict"] = verdict
    if jd_title:
        filter_query["jd_title"] = {"$regex": jd_title, "$options": "i"}
    
    # Get evaluations
    evaluations = await db.evaluations.find(filter_query).sort("timestamp", -1).to_list(1000)
    
    # Create CSV
    output = io.StringIO()
    writer = csv.writer(output)
    
    # Write header
    writer.writerow([
        "Filename", "Job Description", "Score", "Verdict", 
        "Missing Skills", "Hard Score", "Soft Score", "Fuzzy Score", "Timestamp"
    ])
    
    # Write data
    for eval_doc in evaluations:
        writer.writerow([
            eval_doc["filename"],
            eval_doc["jd_title"],
            eval_doc["score"],
            eval_doc["verdict"],
            ", ".join(eval_doc["missing_skills"]),
            eval_doc["breakdown"]["hard"],
            eval_doc["breakdown"]["soft"],
            eval_doc["breakdown"]["fuzzy"],
            eval_doc["timestamp"].isoformat()
        ])
    
    output.seek(0)
    
    return StreamingResponse(
        io.StringIO(output.getvalue()),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=evaluations.csv"}
    )

@api_router.get("/stats")
async def get_stats():
    """Get dashboard statistics"""
    total_evaluations = await db.evaluations.count_documents({})
    high_verdicts = await db.evaluations.count_documents({"verdict": "High"})
    medium_verdicts = await db.evaluations.count_documents({"verdict": "Medium"})
    low_verdicts = await db.evaluations.count_documents({"verdict": "Low"})
    
    # Average score
    pipeline = [{"$group": {"_id": None, "avg_score": {"$avg": "$score"}}}]
    avg_result = await db.evaluations.aggregate(pipeline).to_list(1)
    avg_score = avg_result[0]["avg_score"] if avg_result else 0
    
    return {
        "total_evaluations": total_evaluations,
        "verdict_distribution": {
            "High": high_verdicts,
            "Medium": medium_verdicts,
            "Low": low_verdicts
        },
        "average_score": round(avg_score, 2)
    }

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8001)