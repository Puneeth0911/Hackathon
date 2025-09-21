#!/usr/bin/env python3
"""
Comprehensive Backend API Testing for Resume Relevance System
Tests all API endpoints with the public URL
"""

import requests
import sys
import json
import io
from datetime import datetime
from typing import Dict, Any, List

class ResumeRelevanceAPITester:
    def __init__(self, base_url="https://resume-relevance.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.tests_run = 0
        self.tests_passed = 0
        self.session = requests.Session()
        self.session.headers.update({'Content-Type': 'application/json'})

    def log_test(self, name: str, success: bool, details: str = ""):
        """Log test results"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
            print(f"✅ {name} - PASSED {details}")
        else:
            print(f"❌ {name} - FAILED {details}")
        return success

    def test_health_check(self) -> bool:
        """Test API health check endpoint"""
        try:
            response = self.session.get(f"{self.api_url}/")
            success = response.status_code == 200
            if success:
                data = response.json()
                details = f"- Status: {response.status_code}, Message: {data.get('message', 'N/A')}"
            else:
                details = f"- Status: {response.status_code}, Response: {response.text[:100]}"
            return self.log_test("Health Check", success, details)
        except Exception as e:
            return self.log_test("Health Check", False, f"- Error: {str(e)}")

    def test_get_skills(self) -> bool:
        """Test getting skills list"""
        try:
            response = self.session.get(f"{self.api_url}/skills")
            success = response.status_code == 200
            if success:
                data = response.json()
                skills_count = len(data.get('skills', []))
                details = f"- Status: {response.status_code}, Skills count: {skills_count}"
                # Store skills for later tests
                self.current_skills = data.get('skills', [])
            else:
                details = f"- Status: {response.status_code}, Response: {response.text[:100]}"
            return self.log_test("Get Skills", success, details)
        except Exception as e:
            return self.log_test("Get Skills", False, f"- Error: {str(e)}")

    def test_update_skills(self) -> bool:
        """Test updating skills list"""
        try:
            # Test with a subset of skills plus a new one
            test_skills = ["Python", "JavaScript", "React", "Machine Learning", "Test Skill"]
            response = self.session.put(f"{self.api_url}/skills", json=test_skills)
            success = response.status_code == 200
            if success:
                data = response.json()
                details = f"- Status: {response.status_code}, Updated skills: {len(test_skills)}"
            else:
                details = f"- Status: {response.status_code}, Response: {response.text[:100]}"
            return self.log_test("Update Skills", success, details)
        except Exception as e:
            return self.log_test("Update Skills", False, f"- Error: {str(e)}")

    def test_parse_job_description(self) -> bool:
        """Test job description parsing with text file"""
        try:
            # Create a test job description text file
            jd_content = "Looking for Python developer with React experience and machine learning skills"
            files = {'file': ('test_jd.txt', jd_content.encode('utf-8'), 'text/plain')}
            
            # Remove Content-Type header for multipart requests
            headers = {k: v for k, v in self.session.headers.items() if k.lower() != 'content-type'}
            response = requests.post(f"{self.api_url}/parse-jd", files=files, headers=headers)
            success = response.status_code == 200
            if success:
                data = response.json()
                text_length = len(data.get('text', ''))
                details = f"- Status: {response.status_code}, Parsed text length: {text_length}"
            else:
                details = f"- Status: {response.status_code}, Response: {response.text[:100]}"
            return self.log_test("Parse Job Description", success, details)
        except Exception as e:
            return self.log_test("Parse Job Description", False, f"- Error: {str(e)}")

    def test_evaluate_resumes(self) -> bool:
        """Test resume evaluation - the core functionality"""
        try:
            # Test job description
            jd_text = "Looking for Python developer with React experience and machine learning skills. Must have 3+ years experience."
            jd_title = "Senior Python Developer"
            
            # Test resume content
            resume_content = "Experienced Python developer with 3 years React experience. Worked on machine learning projects using scikit-learn and TensorFlow."
            
            # Prepare form data and files
            data = {
                'jd_text': jd_text,
                'jd_title': jd_title
            }
            files = {'files': ('test_resume.txt', resume_content.encode('utf-8'), 'text/plain')}
            
            # Remove Content-Type header for multipart requests
            headers = {k: v for k, v in self.session.headers.items() if k.lower() != 'content-type'}
            response = requests.post(f"{self.api_url}/evaluate", data=data, files=files, headers=headers)
            success = response.status_code == 200
            
            if success:
                result = response.json()
                results = result.get('results', [])
                if results and len(results) > 0:
                    first_result = results[0]
                    score = first_result.get('score', 0)
                    verdict = first_result.get('verdict', 'Unknown')
                    details = f"- Status: {response.status_code}, Score: {score}, Verdict: {verdict}"
                    # Store evaluation ID for later tests
                    self.test_evaluation_data = first_result
                else:
                    details = f"- Status: {response.status_code}, No results returned"
                    success = False
            else:
                details = f"- Status: {response.status_code}, Response: {response.text[:200]}"
            
            return self.log_test("Evaluate Resumes", success, details)
        except Exception as e:
            return self.log_test("Evaluate Resumes", False, f"- Error: {str(e)}")

    def test_get_evaluations(self) -> bool:
        """Test getting evaluations list"""
        try:
            response = self.session.get(f"{self.api_url}/evaluations")
            success = response.status_code == 200
            if success:
                data = response.json()
                total = data.get('total', 0)
                evaluations = data.get('evaluations', [])
                details = f"- Status: {response.status_code}, Total evaluations: {total}, Returned: {len(evaluations)}"
            else:
                details = f"- Status: {response.status_code}, Response: {response.text[:100]}"
            return self.log_test("Get Evaluations", success, details)
        except Exception as e:
            return self.log_test("Get Evaluations", False, f"- Error: {str(e)}")

    def test_get_evaluations_with_filters(self) -> bool:
        """Test getting evaluations with filters"""
        try:
            # Test with score filter
            params = {'score_min': 50, 'score_max': 100}
            response = self.session.get(f"{self.api_url}/evaluations", params=params)
            success = response.status_code == 200
            if success:
                data = response.json()
                total = data.get('total', 0)
                details = f"- Status: {response.status_code}, Filtered evaluations: {total}"
            else:
                details = f"- Status: {response.status_code}, Response: {response.text[:100]}"
            return self.log_test("Get Evaluations with Filters", success, details)
        except Exception as e:
            return self.log_test("Get Evaluations with Filters", False, f"- Error: {str(e)}")

    def test_get_stats(self) -> bool:
        """Test getting dashboard statistics"""
        try:
            response = self.session.get(f"{self.api_url}/stats")
            success = response.status_code == 200
            if success:
                data = response.json()
                total_evals = data.get('total_evaluations', 0)
                avg_score = data.get('average_score', 0)
                verdict_dist = data.get('verdict_distribution', {})
                details = f"- Status: {response.status_code}, Total: {total_evals}, Avg Score: {avg_score}, Verdicts: {verdict_dist}"
            else:
                details = f"- Status: {response.status_code}, Response: {response.text[:100]}"
            return self.log_test("Get Statistics", success, details)
        except Exception as e:
            return self.log_test("Get Statistics", False, f"- Error: {str(e)}")

    def test_export_csv(self) -> bool:
        """Test CSV export functionality"""
        try:
            response = self.session.get(f"{self.api_url}/export-csv")
            success = response.status_code == 200
            if success:
                content_type = response.headers.get('content-type', '')
                content_length = len(response.content)
                details = f"- Status: {response.status_code}, Content-Type: {content_type}, Size: {content_length} bytes"
            else:
                details = f"- Status: {response.status_code}, Response: {response.text[:100]}"
            return self.log_test("Export CSV", success, details)
        except Exception as e:
            return self.log_test("Export CSV", False, f"- Error: {str(e)}")

    def test_error_handling(self) -> bool:
        """Test API error handling"""
        try:
            # Test with invalid file format
            files = {'files': ('test.xyz', b"test content", 'application/octet-stream')}
            data = {'jd_text': 'test job description', 'jd_title': 'Test Job'}
            
            # Remove Content-Type header for multipart requests
            headers = {k: v for k, v in self.session.headers.items() if k.lower() != 'content-type'}
            response = requests.post(f"{self.api_url}/evaluate", data=data, files=files, headers=headers)
            
            # Should return 200 but with error in results
            success = response.status_code == 200
            if success:
                result = response.json()
                results = result.get('results', [])
                if results and 'error' in results[0]:
                    details = f"- Status: {response.status_code}, Error handled correctly: {results[0]['error']}"
                else:
                    details = f"- Status: {response.status_code}, Error handling unclear"
                    success = False
            else:
                details = f"- Status: {response.status_code}, Response: {response.text[:100]}"
            
            return self.log_test("Error Handling", success, details)
        except Exception as e:
            return self.log_test("Error Handling", False, f"- Error: {str(e)}")

    def run_all_tests(self) -> bool:
        """Run all backend API tests"""
        print("🚀 Starting Resume Relevance API Testing...")
        print(f"📍 Testing against: {self.base_url}")
        print("=" * 60)
        
        # Initialize
        self.current_skills = []
        self.test_evaluation_data = {}
        
        # Run tests in logical order
        tests = [
            self.test_health_check,
            self.test_get_skills,
            self.test_update_skills,
            self.test_parse_job_description,
            self.test_evaluate_resumes,  # Core functionality
            self.test_get_evaluations,
            self.test_get_evaluations_with_filters,
            self.test_get_stats,
            self.test_export_csv,
            self.test_error_handling
        ]
        
        for test in tests:
            test()
            print()  # Add spacing between tests
        
        # Summary
        print("=" * 60)
        print(f"📊 Test Results: {self.tests_passed}/{self.tests_run} tests passed")
        
        if self.tests_passed == self.tests_run:
            print("🎉 All backend API tests PASSED!")
            return True
        else:
            failed = self.tests_run - self.tests_passed
            print(f"⚠️  {failed} test(s) FAILED - Backend needs attention")
            return False

def main():
    """Main test execution"""
    tester = ResumeRelevanceAPITester()
    success = tester.run_all_tests()
    return 0 if success else 1

if __name__ == "__main__":
    sys.exit(main())