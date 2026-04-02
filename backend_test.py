#!/usr/bin/env python3
"""
ORI SaaS Backend API Testing Suite
Tests all authentication, dashboard, and AI copilot endpoints
"""

import requests
import sys
import json
import time
from datetime import datetime

class ORIAPITester:
    def __init__(self, base_url="https://ori-nexus.preview.emergentagent.com"):
        self.base_url = base_url
        self.session = requests.Session()
        self.session.headers.update({'Content-Type': 'application/json'})
        self.tests_run = 0
        self.tests_passed = 0
        self.failed_tests = []
        self.admin_credentials = {
            "email": "admin@ori.app",
            "password": "OriAdmin2026!"
        }

    def log(self, message, level="INFO"):
        timestamp = datetime.now().strftime("%H:%M:%S")
        print(f"[{timestamp}] {level}: {message}")

    def run_test(self, name, method, endpoint, expected_status, data=None, auth_required=False):
        """Run a single API test"""
        url = f"{self.base_url}/api/{endpoint}"
        self.tests_run += 1
        
        self.log(f"Testing {name}...")
        
        try:
            if method == 'GET':
                response = self.session.get(url)
            elif method == 'POST':
                response = self.session.post(url, json=data)
            elif method == 'PUT':
                response = self.session.put(url, json=data)
            elif method == 'DELETE':
                response = self.session.delete(url)

            success = response.status_code == expected_status
            
            if success:
                self.tests_passed += 1
                self.log(f"✅ {name} - Status: {response.status_code}", "PASS")
                try:
                    return True, response.json() if response.content else {}
                except:
                    return True, {}
            else:
                self.log(f"❌ {name} - Expected {expected_status}, got {response.status_code}", "FAIL")
                self.log(f"   Response: {response.text[:200]}", "FAIL")
                self.failed_tests.append({
                    "test": name,
                    "endpoint": endpoint,
                    "expected": expected_status,
                    "actual": response.status_code,
                    "response": response.text[:200]
                })
                return False, {}

        except Exception as e:
            self.log(f"❌ {name} - Error: {str(e)}", "ERROR")
            self.failed_tests.append({
                "test": name,
                "endpoint": endpoint,
                "error": str(e)
            })
            return False, {}

    def test_health_check(self):
        """Test API health endpoint"""
        return self.run_test("API Health Check", "GET", "", 200)

    def test_admin_login(self):
        """Test admin login and store session"""
        success, response = self.run_test(
            "Admin Login",
            "POST",
            "auth/login",
            200,
            data=self.admin_credentials
        )
        if success and 'id' in response:
            self.log(f"Admin logged in successfully: {response.get('name', 'Unknown')}")
            return True
        return False

    def test_register_new_user(self):
        """Test user registration"""
        test_user = {
            "name": f"Test User {int(time.time())}",
            "email": f"test_{int(time.time())}@example.com",
            "password": "TestPass123!"
        }
        
        success, response = self.run_test(
            "User Registration",
            "POST",
            "auth/register",
            200,
            data=test_user
        )
        return success and 'id' in response

    def test_auth_me(self):
        """Test getting current user info"""
        return self.run_test("Get Current User", "GET", "auth/me", 200, auth_required=True)[0]

    def test_logout(self):
        """Test logout"""
        return self.run_test("Logout", "POST", "auth/logout", 200)[0]

    def test_forgot_password(self):
        """Test forgot password endpoint"""
        return self.run_test(
            "Forgot Password",
            "POST",
            "auth/forgot-password",
            200,
            data={"email": "admin@ori.app"}
        )[0]

    def test_dashboard_metrics(self):
        """Test dashboard metrics endpoint"""
        success, response = self.run_test(
            "Dashboard Metrics",
            "GET",
            "dashboard/metrics",
            200,
            auth_required=True
        )
        
        if success:
            required_fields = ['active_projects', 'tasks_due_today', 'productivity_score', 'ai_recommendations']
            missing_fields = [field for field in required_fields if field not in response]
            if missing_fields:
                self.log(f"⚠️  Missing fields in metrics: {missing_fields}", "WARN")
            else:
                self.log("✅ All required metrics fields present", "PASS")
        
        return success

    def test_dashboard_projects(self):
        """Test dashboard projects endpoint"""
        success, response = self.run_test(
            "Dashboard Projects",
            "GET",
            "dashboard/projects",
            200,
            auth_required=True
        )
        
        if success and isinstance(response, list):
            self.log(f"✅ Retrieved {len(response)} projects", "PASS")
        
        return success

    def test_dashboard_tasks(self):
        """Test dashboard tasks endpoint"""
        success, response = self.run_test(
            "Dashboard Tasks",
            "GET",
            "dashboard/tasks",
            200,
            auth_required=True
        )
        
        if success and isinstance(response, list):
            self.log(f"✅ Retrieved {len(response)} tasks", "PASS")
        
        return success

    def test_dashboard_activity(self):
        """Test dashboard activity endpoint"""
        success, response = self.run_test(
            "Dashboard Activity",
            "GET",
            "dashboard/activity",
            200,
            auth_required=True
        )
        
        if success and isinstance(response, list):
            self.log(f"✅ Retrieved {len(response)} activity items", "PASS")
        
        return success

    def test_ai_chat(self):
        """Test AI chat endpoint"""
        chat_data = {
            "message": "Hello, can you help me with a quick summary?",
            "session_id": None
        }
        
        success, response = self.run_test(
            "AI Chat",
            "POST",
            "ai/chat",
            200,
            data=chat_data,
            auth_required=True
        )
        
        if success:
            if 'response' in response and 'session_id' in response:
                self.log(f"✅ AI responded with session: {response.get('session_id', 'Unknown')}", "PASS")
                return True
            else:
                self.log("⚠️  AI response missing required fields", "WARN")
        
        return success

    def test_brute_force_protection(self):
        """Test brute force protection on login"""
        self.log("Testing brute force protection (this may take a moment)...")
        
        # Try 6 failed login attempts
        bad_credentials = {"email": "admin@ori.app", "password": "wrongpassword"}
        
        for i in range(6):
            success, response = self.run_test(
                f"Brute Force Attempt {i+1}",
                "POST",
                "auth/login",
                401 if i < 5 else 429,  # Expect 429 (Too Many Requests) on 6th attempt
                data=bad_credentials
            )
            
            if i == 5 and response and "Too many login attempts" in str(response):
                self.log("✅ Brute force protection working correctly", "PASS")
                return True
        
        return False

    def run_all_tests(self):
        """Run all tests in sequence"""
        self.log("🚀 Starting ORI Backend API Tests")
        self.log(f"Testing against: {self.base_url}")
        
        # Health check
        self.test_health_check()
        
        # Authentication tests
        if not self.test_admin_login():
            self.log("❌ Admin login failed - stopping tests", "ERROR")
            return False
        
        self.test_auth_me()
        self.test_register_new_user()
        self.test_forgot_password()
        
        # Dashboard tests (require auth)
        self.test_dashboard_metrics()
        self.test_dashboard_projects()
        self.test_dashboard_tasks()
        self.test_dashboard_activity()
        
        # AI tests (require auth)
        self.test_ai_chat()
        
        # Security tests
        self.test_logout()
        self.test_brute_force_protection()
        
        # Final results
        self.print_results()
        return self.tests_passed == self.tests_run

    def print_results(self):
        """Print test results summary"""
        self.log("=" * 60)
        self.log(f"📊 Test Results: {self.tests_passed}/{self.tests_run} passed")
        
        if self.failed_tests:
            self.log("❌ Failed Tests:")
            for test in self.failed_tests:
                error_msg = test.get('error', f"Expected {test.get('expected')}, got {test.get('actual')}")
                self.log(f"   - {test['test']}: {error_msg}")
        else:
            self.log("🎉 All tests passed!")
        
        self.log("=" * 60)

def main():
    """Main test runner"""
    tester = ORIAPITester()
    success = tester.run_all_tests()
    return 0 if success else 1

if __name__ == "__main__":
    sys.exit(main())