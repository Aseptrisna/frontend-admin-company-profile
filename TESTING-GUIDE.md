# Testing Guide - Admin Authorization

## Test with Admin User

### Prerequisites
1. Login as an admin user
2. Get your JWT token
3. Note your companyId from the token payload

### Test Cases

#### 1. Company Profile (Should Work ✅)
`ash
# Get your company profile
GET /companies/{your-company-id}
Authorization: Bearer {your-token}

# Update your company
PATCH /companies/{your-company-id}
Authorization: Bearer {your-token}
Body: { "name": "Updated Name" }

# Upload company logo
POST /companies/{your-company-id}/upload-logo
Authorization: Bearer {your-token}
Body: multipart/form-data with 'logo' file
`

#### 2. Try to Access Another Company (Should Fail ❌)
`ash
# Get another company - Should return 403 Forbidden
GET /companies/{other-company-id}
Authorization: Bearer {your-token}
`

#### 3. Test All Other Modules (Should Work ✅)

**Services:**
- GET /services - Lists only your company's services
- POST /services - Creates service for your company
- GET /services/:id - Gets your service
- PATCH /services/:id - Updates your service
- DELETE /services/:id - Deletes your service

**Team:**
- GET /team
- POST /team
- GET /team/:id
- PATCH /team/:id
- DELETE /team/:id

**News:**
- GET /news
- POST /news
- GET /news/:id
- PATCH /news/:id
- DELETE /news/:id

**Gallery:**
- GET /gallery
- POST /gallery
- GET /gallery/:id
- PATCH /gallery/:id
- DELETE /gallery/:id

**Portfolio:**
- GET /portfolio
- POST /portfolio
- GET /portfolio/:id
- PATCH /portfolio/:id
- DELETE /portfolio/:id

**And all other modules...**

### Expected Behavior

✅ **Admin can:**
- View/edit their own company profile
- Full CRUD on all modules (services, team, news, etc.) for their company only
- Upload files for their company resources

❌ **Admin cannot:**
- View other companies' data
- Create new companies
- Delete any company
- Access superadmin-only endpoints

### HTTP Status Codes
- 200/201: Success
- 403: Forbidden (trying to access other company's data)
- 404: Not Found (resource doesn't exist)
- 401: Unauthorized (invalid token)

## Test with Postman/Thunder Client

1. Set up environment variables:
   - API_URL: http://localhost:3000/api
   - TOKEN: Your JWT token
   - COMPANY_ID: Your company ID

2. Import test collection or manually test endpoints

3. Verify all responses match expected behavior

## Quick Test Script

Run this with your credentials:
`ash
# Replace with your actual token and company ID
TOKEN="your-jwt-token"
COMPANY_ID="your-company-id"
API="http://localhost:3000/api"

# Test company access
curl -X GET "/companies/" -H "Authorization: Bearer "

# Test services
curl -X GET "/services" -H "Authorization: Bearer "

# Test team
curl -X GET "/team" -H "Authorization: Bearer "
`

Date: 2026-02-03
