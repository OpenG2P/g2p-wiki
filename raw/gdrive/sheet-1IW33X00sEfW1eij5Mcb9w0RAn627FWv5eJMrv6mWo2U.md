<!--
gdrive_id: 1IW33X00sEfW1eij5Mcb9w0RAn627FWv5eJMrv6mWo2U
gdrive_kind: spreadsheet
source_url: https://docs.google.com/spreadsheets/d/1IW33X00sEfW1eij5Mcb9w0RAn627FWv5eJMrv6mWo2U/edit
fetched_at: 2026-07-20T10:08:19.593Z
referenced_from:
  - (inside folder 1uMpI3K87q-ffGYvzfsDB98Bw5jW7qkRP)
-->
```csv
API Module,SPAR Account Mapper,,
Source link,https://github.com/OpenG2P/openg2p-spar-mapper-test/tree/develop/functional-test,,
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
,,,
To Setup a mock server and configure it on Postman collection follow below steps:,,,
STEPS,NAME,DESCRIPTION,
Step1,Creating Mock Server,"1.Naviagate to mock server section in Postman
2.Click on + Mark to create new new mock server
3.Select the collection
4.Give mock server a name
5.Click on ""Create Mock Server""",
Step 2,Configuring mock server in async api calls,"1. Copy the Mock server URL
2.Navigate to one of the async API
3.Paste the Mock server URL in the ""sender_uri"" fields of the API request body
",
,,,
Sl. No.,End Point,Testcase Scenario,Note
AM_001,mapper/sync/link,Link single id with fa,It will link a single id with an fa if those are not linked
AM_002,,Link multiple ids with fas,There will be 100 records in the request body to link
AM_003,,Link with invalid action,
AM_004,,Link with invalid Id,
AM_005,,Link id with empty fa,
AM_006,,Link empty id with fa,
AM_007,,Link already mapped Id,
AM_008,mapper/sync/resolve,Fetch single fa,
AM_009,,Fetch Multiple fas,There will be 100 records in the request body to fetch
AM_010,,Fetch fa with invalid Id,
AM_011,,Fetch fa with invalid action,
AM_012,,Fetch fa with Empty id/fa,
AM_013,mapper/sync/update,Update single id with fa,FA details updation required in request body
AM_014,,Update multiple ids with fas,There will be 100 records in the request body to update
AM_015,,Update with invalid action,
AM_016,,Update with invalid id,
AM_017,,Update id with empty fa,
AM_018,,Update empty id with fa,
AM_019,mapper/sync/unlink,Unlink single id with fa,It will unlink a single id with an fa if those are linked
AM_020,,Unlink multiple ids with fas,There will be 100 records in the request body to unlink
AM_021,,Unlink with invalid action,
AM_022,,Unlink with Invalid Id,
AM_023,,Unlink id with empty fa,
AM_024,,Unlink empty id with fa,
AM_025,mapper/async/link,Link single id with fa,
AM_026,,Link multiple ids with fas,There will be 100 records in the request body to link
AM_027,,Link with invalid action,
AM_028,,Link with invalid Id,
AM_029,,Link id with empty fa,
AM_030,,Link empty id with fa,
AM_031,,Link already mapped Id,
AM_032,mapper/async/resolve,Fetch single fa,
AM_033,,Fetch multiple fas,There will be 100 records in the request body to fetch
AM_034,,Fetch fa with invalid Id,
AM_035,,Fetch fa with invalid action,
AM_036,,Fetch fa with empty id/fa,
AM_037,mapper/async/update,Update single id with fa,FA details updation required in request body
AM_038,,Update multiple ids with fas,There will be 100 records in the request body to update
AM_039,,Update with invalid action,
AM_040,,Update with invalid id,
AM_041,,Update id with empty fa,
AM_042,,Update empty id with fa,
AM_043,mapper/async/unlink,Unlink single id with fa,
AM_044,,Unlink multiple ids with fas,There will be 100 records in the request body to unlink
AM_045,,Unlink with Invalid Action,
AM_046,,Unlink with Invalid Id,
AM_047,,Unlink id with empty fa,
AM_048,,Unlink empty id with fa,
```
