<!--
gdrive_id: 1j0YZkklpOxUvDimNyT43JXRxUjWTb2X4ltsWOKnHfTA
gdrive_kind: spreadsheet
source_url: https://docs.google.com/spreadsheets/d/1j0YZkklpOxUvDimNyT43JXRxUjWTb2X4ltsWOKnHfTA/edit
fetched_at: 2026-07-20T10:08:19.593Z
referenced_from:
  - (inside folder 1F26WRAecf3Uqfen7xPWuHWMYhpJkzRtC)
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
AM_001,mapper/sync/link,link single id and fa(S),It will link a single id with an fa if those are not linked
AM_002,,link single id and fa(NS),There will be 100 records in the request body to link
AM_003,,link single id and fa with invalid sender id(S),
AM_004,,link invalid id and fa as compare to JWT payload(S),
AM_005,,link multiple ids with fas(S),
AM_006,,link multiple ids with fas(NS),
AM_007,,link multiple ids with fas with invalid sender id(S),
AM_008,,link multiple ids with fas as invalid JWT payload(S),
AM_009,,link with invalid action(S),There will be 100 records in the request body to fetch
AM_010,,link id with empty fa(S),
AM_011,,link empty id with fa(S),
AM_012,,link already mapped Id(S),
AM_013,mapper/sync/resolve,fetch single fa(S),FA details updation required in request body
AM_014,,fetch single fa(NS),There will be 100 records in the request body to update
AM_015,,Fetch single fa with invalid sender id(S),
AM_016,,Fetch single fa with invalid JWT payload(S),
AM_017,,fetch multiple fas(S),
AM_018,,fetch multiple fas(NS),
AM_019,,fetch multiple fas with invalid sender id(S),It will unlink a single id with an fa if those are linked
AM_020,,fetch multiple fas with invalid JWT payload(S),There will be 100 records in the request body to unlink
AM_021,,fetch fa with invalid action(S),
AM_022,,fetch fa with invalid Id(S),
AM_023,,fetch fa with empty id(S),
AM_024,mapper/sync/update,update single id and fa(S),
AM_025,,update single id and fa(NS),
AM_026,,update single id and fa with invalid sender id(S),There will be 100 records in the request body to link
AM_027,,update id and fa with invalid JWT payload(S),
AM_028,,update multiple ids with fas(S),
AM_029,,update multiple ids with fas(NS),
AM_030,,update multiple ids with fas with invalid sender id(S),
AM_031,,update multiple ids with fas with invalid JWT payload(S),
AM_032,,update fa with invalid action(S),
AM_033,,update id with empty fa(S),There will be 100 records in the request body to fetch
AM_034,,update with empty id with fa(S),
AM_035,mapper/sync/unlink,unlink single id and fa(S),
AM_036,,unlink single id and fa(NS),
AM_037,,unlink single id and fa with invalid sender id(S),FA details updation required in request body
AM_038,,unlink single id and fa with invalid JWT payload(S),There will be 100 records in the request body to update
AM_039,,unlink multiple ids with fas(S),
AM_040,,unlink multiple ids with fas(NS),
AM_041,,unlink multiple ids with fas with invalid sender id(S),
AM_042,,unlink multiple ids with fas as invalid JWT payload,
AM_043,,unlink with invalid action(S),
AM_044,,unlink with invalid Id(S),There will be 100 records in the request body to unlink
AM_045,,unlink id with empty fa(S),
AM_046,,unlink empty id with fa(S),
AM_047,mapper/async/link,link single id and fa(S),
AM_048,,link single id and fa(NS),
AM_049,,link single id and fa with invalid sender id(S),
AM_050,,link invalid id and fa as compare to JWT payload(S),
AM_051,,link multiple ids with fas(S),
AM_052,,link multiple ids with fas(NS),
AM_053,,link multiple ids with fas with invalid sender id(S),
AM_054,,link multiple ids with fas as invalid JWT payload(S),
AM_055,,link with invalid action(S),
AM_056,,link id with empty fa(S),
AM_057,,link empty id with fa(S),
AM_058,,link already mapped Id(S),
AM_059,mapper/async/resolve,fetch single fa(S),
AM_060,,fetch single fa(NS),
AM_061,,Fetch single fa with invalid sender id(S),
AM_062,,Fetch single fa with invalid JWT payload(S),
AM_063,,fetch multiple fas(S),
AM_064,,fetch multiple fas(NS),
AM_065,,fetch multiple fas with invalid sender id(S),
AM_066,,fetch multiple fas with invalid JWT payload(S),
AM_067,,fetch fa with invalid action(S),
AM_068,,fetch fa with invalid Id(S),
AM_069,,fetch fa with empty id(S),
AM_070,mapper/async/update,update single id and fa(S),
AM_071,,update single id and fa(NS),
AM_072,,update single id and fa with invalid sender id(S),
AM_073,,update id and fa with invalid JWT payload(S),
AM_074,,update multiple ids with fas(S),
AM_075,,update multiple ids with fas(NS),
AM_076,,update multiple ids with fas with invalid sender id(S),
AM_077,,update multiple ids with fas with invalid JWT payload(S),
AM_078,,update fa with invalid action(S),
AM_079,,update id with empty fa(S),
AM_080,,update with empty id with fa(S),
AM_081,mapper/async/unlink,unlink single id and fa(S),
AM_082,,unlink single id and fa(NS),
AM_083,,unlink single id and fa with invalid sender id(S),
AM_084,,unlink single id and fa with invalid JWT payload(S),
AM_085,,unlink multiple ids with fas(S),
AM_086,,unlink multiple ids with fas(NS),
AM_087,,unlink multiple ids with fas with invalid sender id(S),
AM_088,,unlink multiple ids with fas as invalid JWT payload,
AM_089,,unlink with invalid action(S),
AM_090,,unlink with invalid Id(S),
AM_091,,unlink id with empty fa(S),
AM_092,,unlink empty id with fa(S),
```
