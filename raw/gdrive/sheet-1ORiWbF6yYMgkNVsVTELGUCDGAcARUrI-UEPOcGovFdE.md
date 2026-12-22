<!--
gdrive_id: 1ORiWbF6yYMgkNVsVTELGUCDGAcARUrI-UEPOcGovFdE
gdrive_kind: spreadsheet
source_url: https://docs.google.com/spreadsheets/d/1ORiWbF6yYMgkNVsVTELGUCDGAcARUrI-UEPOcGovFdE/edit
fetched_at: 2026-07-20T10:08:19.593Z
referenced_from:
  - (inside folder 1OyMyVC2sxCv1FjUxFptYAHPrCS_aRj5J)
-->
```csv
API module,SPAR G2P Connect ID Account Mapper,,
API source link,,,
,,,
"To import a Postman collection and environment from a GitHub repository and run it in Postman, follow these steps:",,,
STEPS,NAME,DESCRIPTION,
Step 1,Access GitHub Repository,Navigate to GitHub repository where your Postman collection and environment files are stored.,
Step 2,Clone Repository,Clone the repository into a local machine if it is not.,
Step 3,Open Postman,Launch the Postman application on computer.,
Step 4,Import Collection,"In Postman, click on the ""Import"" button in the top left corner.",
Step 5,Choose Import Source,"Select the ""Import From Link"" option.",
Step 6,Enter Collection URL,"Enter the raw URL of Postman collection JSON file in the GitHub repository. To get the raw URL, navigate to the collection file in your GitHub repository, click on it, and then click the ""Raw"" button. Copy the URL from your browser's address bar",
Step 7,Import Environment,Repeat the same process to import the environment JSON file from the GitHub repository.,
Step 8,Select Files to Import,"Postman will detect the collection and environment files at the provided URLs. Select the files to import and click ""Continue"".",
Step 9,Review Import Settings,"Postman will display import settings such as collection name, folder structure, and environment variables (if applicable). Review and adjust these settings as needed, then click ""Import"".",
,,,
Sl. No.,End Point,Testcase Scenario,Note
SSAPI_01,/dfsp/getLevels,get levels ,"Parent value should be entered in the request body to get level. Eg: 0,1,..,4 "
SSAPI_02,/dfsp/getLevelValues,get levels values ,"Based on levels response, level id and parent will be entered in the request body to generate levels values"
SSAPI_03,/selfservice/test_strategy,test strategy for bank account fa,This api will check the structure 
SSAPI_04,,test strategy for mobile wallet fa,This api will check the structure 
SSAPI_05,,test strategy for email wallet fa,This api will check the structure 
SSAPI_06,/selfservice/link,link with valid details,Valid details should be there in request body
SSAPI_07,,link with invalid fa type,add random fa type which is not in the system
SSAPI_08,,link with invalid strategy id,add random strategy id which is not in the system
SSAPI_09,,link with missing field,Any of the field is missing except fa type and strategy id
SSAPI_10,,link already mapped id and fa,This api will check the structure 
SSAPI_11,/selfservice/update,update with valid details,Valid details should be there in request body
SSAPI_12,,update with invalid fa type,add random fa type which is not in the system
SSAPI_13,,update with invalid strategy id,add random strategy id which is not in the system
SSAPI_14,,update with missing field,Any of the field is missing except fa type and strategy id
SSAPI_15,/selfservice/resolve,fetch details,
SSAPI_16,,fetch details without mapping id and fa,
SSAPI_17,/selfservice/unlink,unlink,
SSAPI_18,/auth/profile,get profile with boolean as false,
SSAPI_19,,get profile with boolean as true,
SSAPI_20,,get profile with boolean as empty,
SSAPI_21,,get profile(unauthorised)),
SSAPI_22,/auth/logout,logout ,
SSAPI_23,/auth/getLoginProviders,get login providers,
SSAPI_24,/auth/getLoginProviderRedirect/Id,get login provider redirect,
SSAPI_25,,authentication,This api must run to proceed further for next step. This is required to run for profile and selfservice endpoint.
```
