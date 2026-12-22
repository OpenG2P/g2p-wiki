<!--
gdrive_id: 1LUiEJ9_UOgEWRr5oZs-DWr44jAYKMN5aWEnZ55WRPGQ
gdrive_kind: spreadsheet
source_url: https://docs.google.com/spreadsheets/d/1LUiEJ9_UOgEWRr5oZs-DWr44jAYKMN5aWEnZ55WRPGQ/edit
fetched_at: 2026-07-20T10:08:19.593Z
referenced_from:
  - (inside folder 1OyMyVC2sxCv1FjUxFptYAHPrCS_aRj5J)
-->
```csv
Story ID,Story,Scenario,Prerequisites,TestCase,Expected Result,Actual Result,Test Execution Env  (Result),Bug ID,Bug Title,Bug Status,Comments,Updated Date
SPAR-1,SPAR Landing Page- UI and Navigation,SPAR landing page,1.Open SPAR portal,Verify whether the user is directed to the SPAR portal.,The user should be directed to the SPAR login page.,,Pass,,,,,03/05/2024
,,SPAR login page,1.Open SPAR portal,Verify the SPAR Login page before Login.,"SPAR login page should have below mentioned fields in it:
1.On Header the following fields should be present,
   a.SPAR logo
   b.Support
   c.Contact
   d.Language
2.SPAR description
3.PROCEED WITH NATIONAL ID -> button

",,Pass,,,,,03/05/2024
,,,1.Open SPAR portal,Verify the fields on header.,"1.On right side of the header the following field should be present Support, Contact, Language options 
2.The SPAR logo should be positioned in the left corner of the header.",,Pass,,,,,03/05/2024
,,,"1.Open SPAR portal
2.SPAR logo",Verify the presence and accuracy of the SPAR logo on the SPAR login page.,"
The SPAR logo should be positioned in the left corner of the header, displaying the name 'SPAR by OpenG2P'.",,Pass,,,,,03/05/2024
,,,"1.Open SPAR portal
2.Click on Support option",,,,Fail,,,,,03/05/2024
,,,"1.Open SPAR portal
2.Click on Contact option",,,,Fail,,,,,03/05/2024
,,,"1.Open SPAR portal
2.Click on Language option",Verify that the user can access the language dropdown on the right corner of the screen.,Language dropdown should be visible in the right corner of the screen.,,Pass,,,,,03/05/2024
,,,"1.Open SPAR portal
2.Click on Language option
3.Select a language",Verify that the user can select a language from the dropdown.,"The user should be able to select a language from the dropdown. The selected language should be displayed on the screen.
",,Pass,,,,,03/05/2024
,,,"1.Open SPAR portal
2.Click on Language option
3.Select a language",Verify that the content on the screen updates according to the selected language.,The content on the screen should update according to the language selected.,,Pass,,,,,03/05/2024
,,,"1.Open SPAR portal
2.Click on Language option
3.Select a language",Verify that the selected language remains applied throughout the session.,The selected language should remain consistent and be applied to all screens/pages visited during the session.,throughout session or until the user changes the language.,Fail,SSSIM-92,Spar UI: Selected language should remain consistent and be applied to all screens/pages visited during the session.,To do,,03/05/2024
,,,"1.Open SPAR portal
2.Click on Language option
3.Select a language",Verify that the selected language persists across different user actions.,"Regardless of the user's actions within the application, the selected language should remains applied consistently.",,Fail,SSSIM-92,Spar UI: Selected language should remain consistent and be applied to all screens/pages visited during the session.,To do,,03/05/2024
,,,"1.Open SPAR portal
2.Click on Language option
3.Select a language",Verify that the selected language is retained even after the page is refreshed.,"After the page refreshes, the selected language should remains applied and visible on the screen.",,Fail,SSSIM-92,Spar UI: Selected language should remain consistent and be applied to all screens/pages visited during the session.,To do,,03/05/2024
,,,"1.Open SPAR portal
2.Description",Verify the description for the SPAR portal.,"In the center of the login page, there should be a heading that says ""Social Payments Account Registry"". Below the heading, there should be a description that says ""With SPAR, choose the account/wallet where you receive your
social benefits in a simple, convenient, secure way"".",,Fail,SSSIM-93,Spar UI: Content should be  in proper format (login page),To do,,03/05/2024
,,,"1.Open SPAR portal
2.Click on Proceed with National ID button","Verify that the user can navigate to the e-signet page upon clicking ""Proceed with National ID""","Upon clicking the ""Proceed with National ID"" button, users should be redirected to the e-signet page.",,Pass,,,,,03/05/2024
SPAR-2,SPAR Homepage- UI and Navigation,Welcome message for the first time user.,"1.Open SPAR portal
2.Click on Proceed with National ID button
3.Provide valid UIN ID and login to SPAR portal
4.User has logged in for the first time.",Verify the presence and accuracy of the welcome message when the user logs in for the first time.,"The welcome message should display ""Welcome to SPAR!"".",,Pass,,,,,03/05/2024
,,,"1.Open SPAR portal
2.Click on Proceed with National ID button
3.Provide valid UIN ID and login to SPAR portal
4.User has logged in for the first time.",Verify the presence and accuracy of the account address message when the user logs in for the first time.,"The screen should display a message ""Your account details are not mapped to the beneficiary program. Please choose where you want to recieve your cash benefits and update your account details""",,Pass,,,,,03/05/2024
,,Language option,"1.Open SPAR portal
2.Click on Proceed with National ID button
3.Provide valid UIN ID and login to SPAR portal
4.User has logged in for the first time.
5.Click on the language option",Verify that the user can access the language dropdown on the right corner of the screen.,Language dropdown should be visible in the right corner of the screen.,,Pass,,,,,03/05/2024
,,,"1.Open SPAR portal
2.Click on Proceed with National ID button
3.Provide valid UIN ID and login to SPAR portal
4.User has logged in for the first time.
5.Click on the language option
6.Select a language",Verify that the user can select a language from the dropdown.,"The user should be able to select a language from the dropdown. The selected language should be displayed on the screen.
",,Pass,,,,,03/05/2024
,,,"1.Open SPAR portal
2.Click on Proceed with National ID button
3.Provide valid UIN ID and login to SPAR portal
4.User has logged in for the first time.
5.Click on the language option
6.Select a language",Verify that the content on the screen updates according to the selected language.,The content on the screen should update according to the language selected.,,Pass,,,,,03/05/2024
,,,"1.Open SPAR portal
2.Click on Proceed with National ID button
3.Provide valid UIN ID and login to SPAR portal
4.User has logged in for the first time.
5.Click on the language option
6.Select a language",Verify that the selected language remains applied throughout the session.,The selected language should remain consistent and be applied to all screens/pages visited during the session.,,Fail,,,,,03/05/2024
,,,"1.Open SPAR portal
2.Click on Proceed with National ID button
3.Provide valid UIN ID and login to SPAR portal
4.User has logged in for the first time.
5.Click on the language option
6.Select a language",Verify that the selected language persists across different user actions.,"Regardless of the user's actions within the application, the selected language should remains applied consistently.",,Fail,,,,,03/05/2024
,,,"1.Open SPAR portal
2.Click on Proceed with National ID button
3.Provide valid UIN ID and login to SPAR portal
4.User has logged in for the first time.
5.Click on the language option
6.Select a language",Verify that the selected language is retained even after the page is refreshed.,"After the page refreshes, the selected language should remains applied and visible on the screen.",,Fail,,,,,03/05/2024
,,User's Profile,"1.Open SPAR portal
2.Click on Proceed with National ID button
3.Provide valid UIN ID and login to SPAR portal
4.User has logged in for the first time
5.User profile location",Verify User Profile Location.,The user profile and image should be located in the top right corner of the page.,,Pass,,,,,03/05/2024
,,,"1.Open SPAR portal
2.Click on Proceed with National ID button
3.Provide valid UIN ID and login to SPAR portal
4.User has logged in for the first time
5.User profile display",Verify User Profile Display.,"The user's first name and last name, along with their profile picture, and a greeting (""Hello, FirstName LastName""), should be displayed accurately.",,Pass,,,,,03/05/2024
,,,"1.Open SPAR portal
2.Click on Proceed with National ID button
3.Provide valid UIN ID and login to SPAR portal
4.User has logged in for the first time
5.Click on profile image",Verify when user clicks on user profile image.,"The user should be able to view two options: ""My Profile"" and ""Logout.""",,Pass,,,,,03/05/2024
,,Support and Contact options,"1.Open SPAR portal
2.Click on Proceed with National ID button
3.Provide valid UIN ID and login to SPAR portal
4.User has logged in for the first time.","Verify Support and Contact Information on the top header of the page.
",Support and contact information should be displayed on the top header of the page.,,Pass,,,,,03/05/2024
,,,"1.Open SPAR portal
2.Click on Proceed with National ID button
3.Provide valid UIN ID and login to SPAR portal
4.User has logged in for the first time.
5.Click on support option",,,,Fail,,,,,03/05/2024
,,,"1.Open SPAR portal
2.Click on Proceed with National ID button
3.Provide valid UIN ID and login to SPAR portal
4.User has logged in for the first time.
5.Click on Contact option",,,,Fail,,,,,03/05/2024
,,Update Account Details button,"1.Open SPAR portal
2.Click on Proceed with National ID button
3.Provide valid UIN ID and login to SPAR portal
4.User has logged in for the first time.
5.Update Account Details button",Verify Update Account Details Button,"An ""Update Your Account Details"" button should be visible at the bottom of the screen.",,Pass,,,,,03/05/2024
,,,"1.Open SPAR portal
2.Click on Proceed with National ID button
3.Provide valid UIN ID and login to SPAR portal
4.User has logged in for the first time.
5.Click on Update Account Details button",Verify Navigation to Update Account Information Page.," User should be navigated to another page titled ""Update Your Account Information"" displaying various types.",,Pass,,,,,03/05/2024
SPAR-3,SPAR UI and Navigation for update account information scenarios,,"1.Open SPAR portal
2.Click on Proceed with National ID button
3.Provide valid UIN ID and login to SPAR portal
4.User has logged in for the first time.
5.Click on Update Account Details button
",Verify that user is navigated to Update Account Information Page.," User should be navigated to the page ""Update Your Account Information"" displaying various types.",,Pass,,,,,03/05/2024
,,,"1.Open SPAR portal
2.Click on Proceed with National ID button
3.Provide valid UIN ID and login to SPAR portal
4.User has logged in for the first time.
5.Click on Update Account Details button
",Verify the Update Account Information Page.,"The page title should read ""Update your account information."" Beneath the title, there should be ""Bank"", ""Mobile Wallet"" and ""Email Wallet-"" account type options.",,Pass,,,,,03/05/2024
,,"Account type as ""Bank""","1.Open SPAR portal
2.Click on Proceed with National ID button
3.Provide valid UIN ID and login to SPAR portal
4.User has logged in for the first time.
5.Click on Update Account Details button
6.Select Bank as account type","Verify that when the user selects ""Bank"" as the type, the selected option is highlighted.",The selected option should be highlighted with a blue box around it.,,,,,,,
,,,"1.Open SPAR portal
2.Click on Proceed with National ID button
3.Provide valid UIN ID and login to SPAR portal
4.User has logged in for the first time.
5.Click on Update Account Details button
6.Select Bank as account type","Verify that when the user selects ""Bank"" as the type,the bank fields appears.","The fields labeled ""Bank,"" ""Branch,"" and ""Account Number"" should be visible on the screen, along with the ""Submit"" and ""Cancel"" buttons.",,Pass,,,,,03/05/2024
,,,"1.Open SPAR portal
2.Click on Proceed with National ID button
3.Provide valid UIN ID and login to SPAR portal
4.User has logged in for the first time.
5.Click on Update Account Details button
6.Select Bank option as account type
7. Bank section",Verify Bank Selection.,"1.Bank field should be a dropdown field.
2.User should be able to select any listed bank from the drop-down lists.",,Pass,,,,,03/05/2024
,,,"1.Open SPAR portal
2.Click on Proceed with National ID button
3.Provide valid UIN ID and login to SPAR portal
4.User has logged in for the first time.
5.Click on Update Account Details button
6.Select Bank option as account type
7.Branch section",Verify Branch Selection.,"1.Branch field should be a dropdown field.
2.User should be able to select any listed branch from the drop-down lists.",,Pass,,,,,03/05/2024
,,,"1.Open SPAR portal
2.Click on Proceed with National ID button
3.Provide valid UIN ID and login to SPAR portal
4.User has logged in for the first time.
5.Click on Update Account Details button
6.Select Bank option as account type
7. Account Number section",Verify Account Number field.,User should be able to input a valid account number specific to the selected bank.,,Pass,,,,,03/05/2024
,,,"1.Open SPAR portal
2.Click on Proceed with National ID button
3.Provide valid UIN ID and login to SPAR portal
4.User has logged in for the first time.
5.Click on Update Account Details button
6.Select Bank option as account type
7. Account Number section",Verify Account Number field is only accept numeric values .,The field should only accept numeric values.,,Pass,,,,,03/05/2024
,,,"1.Open SPAR portal
2.Click on Proceed with National ID button
3.Provide valid UIN ID and login to SPAR portal
4.User has logged in for the first time.
5.Click on Update Account Details button
6.Select Bank as account type
7.Provide all the required fields
8. Click on submit button",Verify submission process when user has filled in all required fields for bank account information.,"A message should be displayed indicating that ""the account information has been successfully added"".",,Pass,,,,,03/05/2024
,,,"1.Open SPAR portal
2.Click on Proceed with National ID button
3.Provide valid UIN ID and login to SPAR portal
4.User has logged in for the first time.
5.Click on Update Account Details button
6.Select Bank option as account type
7. Account Number section
8. provide Invaild account number
9.Click on submit button", Verify Validation for Invalid Account Number,"An error message should be displayed indicating that ""Invalid account number"".",,Pass,,,,,03/05/2024
,,"Account type as ""Mobile Wallet""","1.Open SPAR portal
2.Click on Proceed with National ID button
3.Provide valid UIN ID and login to SPAR portal
4.User has logged in for the first time.
5.Click on Update Account Details button
6.Select Mobile Wallet as account type","Verify that when the user selects ""Mobile Wallet"" as the type, the selected option is highlighted.",The selected option should be highlighted with a blue box around it.,,,,,,,
,,,"1.Open SPAR portal
2.Click on Proceed with National ID button
3.Provide valid UIN ID and login to SPAR portal
4.User has logged in for the first time.
5.Click on Update Account Details button
6.Select Mobile Wallet as account type","Verify that when the user selects ""Mobile Wallet"" as the type,the mobile wallet fields appears.","The fields labeled ""Wallet Provider"", and ""Phone Number"" should be visible on the screen, along with the ""Submit"" and ""Cancel"" buttons.",,Pass,,,,,03/05/2024
,,,"1.Open SPAR portal
2.Click on Proceed with National ID button
3.Provide valid UIN ID and login to SPAR portal
4.User has logged in for the first time.
5.Click on Update Account Details button
6.Select Mobile Wallet option as account type
7. Wallet Provider section",Verify Wallet Provider Selection.,"1.Wallet Provider field should be a dropdown field.
2.User should be able to select any listed wallet provider from the drop-down lists.",,Pass,,,,,03/05/2024
,,,"1.Open SPAR portal
2.Click on Proceed with National ID button
3.Provide valid UIN ID and login to SPAR portal
4.User has logged in for the first time.
5.Click on Update Account Details button
6.Select Mobile Wallet option as account type
7. Phone Number section",Verify Phone Number field.,"User should be able to input a valid phone number, and once entered, it should be displayed in the field.",,Pass,,,,,03/05/2024
,,,"1.Open SPAR portal
2.Click on Proceed with National ID button
3.Provide valid UIN ID and login to SPAR portal
4.User has logged in for the first time.
5.Click on Update Account Details button
6.Select Mobile Wallet option as account type
7. Phone Number section",Verify Phone Number field is only accept number .,The field should only accept numbers.,,Pass,,,,,03/05/2024
,,,"1.Open SPAR portal
2.Click on Proceed with National ID button
3.Provide valid UIN ID and login to SPAR portal
4.User has logged in for the first time.
5.Click on Update Account Details button
6.Select Mobile Wallet as account type
7.Provide all the required fields
8. Click on submit button",Verify submission process when user has filled in all required fields for mobile wallet account information.,"A message should be displayed indicating that ""the account information has been successfully added"".",,Pass,,,,,03/05/2024
,,,"1.Open SPAR portal
2.Click on Proceed with National ID button
3.Provide valid UIN ID and login to SPAR portal
4.User has logged in for the first time.
5.Click on Update Account Details button
6.Select Mobile Wallet option as account type
7. Phone Number section
8. provide Invaild phone number
9.Click on submit button", Verify Validation for Invalid Phone Number.,"An error message should be displayed indicating that ""Invalid phone number"".",,Pass,,,,,03/05/2024
,,"Account type as ""M-Pesa""","1.Open SPAR portal
2.Click on Proceed with National ID button
3.Provide valid UIN ID and login to SPAR portal
4.User has logged in for the first time.
5.Click on Update Account Details button
6.Select Email wallet as account type","Verify that when the user selects ""Email wallet"" as the type, the selected option is highlighted.",The selected option should be highlighted with a blue box around it.,,,,,,,
,,,"1.Open SPAR portal
2.Click on Proceed with National ID button
3.Provide valid UIN ID and login to SPAR portal
4.User has logged in for the first time.
5.Click on Update Account Details button
6.Select Email wallet as account type","Verify that when the user selects ""Email wallet"" as the type,the wallet fields appears.","The fields labeled ""Email ID"" should be visible on the screen, along with the ""Submit"" and ""Cancel"" buttons.",,Pass,,,,,03/05/2024
,,,"1.Open SPAR portal
2.Click on Proceed with National ID button
3.Provide valid UIN ID and login to SPAR portal
4.User has logged in for the first time.
5.Click on Update Account Details button
6.Select Mobile Wallet option as account type
7. Email ID section",Verify Email ID Selection.,"User should be able to input a valid email ID, and once entered, it should be displayed in the field.",,,,,,,
,,,"1.Open SPAR portal
2.Click on Proceed with National ID button
3.Provide valid UIN ID and login to SPAR portal
4.User has logged in for the first time.
5.Click on Update Account Details button
6.Select Email wallet as account type
7.Provide all the required fields
8. Click on submit button",Verify submission process when user has filled in all required fields for m-pesa account information.,"A message should be displayed indicating that ""the account information has been successfully added"".",,Pass,,,,,03/05/2024
,,,"1.Open SPAR portal
2.Click on Proceed with National ID button
3.Provide valid UIN ID and login to SPAR portal
4.User has logged in for the first time.
5.Click on Update Account Details button
6.Select Email wallet option as account type
7. Email ID section
8. provide Invaild  Email ID
9.Click on submit button", Verify Validation for Invalid  Email ID.,"An error message should be displayed indicating that ""Invalid Email ID"".",,Fail,,,,,03/05/2024
,,,"1.Open SPAR portal
2.Click on Proceed with National ID button
3.Provide valid UIN ID and login to SPAR portal
4.User has logged in for the first time.
5.Click on Update Account Details button
6.Select any account type (e.g., Bank, Mobile Wallet, Email wallet).",Verify display of fields and Buttons.,"The fields relevant to the selected account type, along with the Submit and Cancel buttons, are displayed on the screen.",,Pass,,,,,03/05/2024
,,Submit and Cancel buttons,"1.Open SPAR portal
2.Click on Proceed with National ID button
3.Provide valid UIN ID and login to SPAR portal
4.User has logged in for the first time.
5.Click on Update Account Details button
6.Select any account type (e.g., Bank, Mobile Wallet, Email Wallet)
7.Click on Submit button","Verify that when the user clicks on the submit button, a confirmation message is displayed.","
A confirmation message stating ""Account information has been successfully added"" should be displayed.",,Pass,,,,,03/05/2024
,,,"1.Open SPAR portal
2.Click on Proceed with National ID button
3.Provide valid UIN ID and login to SPAR portal
4.User has logged in for the first time.
5.Click on Update Account Details button
6.Select any account type (e.g., Bank, Mobile Wallet, Email Wallet)
7.Click on Submit button","Verify that when the user clicks on the submit button, they are redirected to the next page.
","After displaying the confirmation message, the user should be automatically redirected to the next page.",,Pass,,,,,03/05/2024
,,,"1.Open SPAR portal
2.Click on Proceed with National ID button
3.Provide valid UIN ID and login to SPAR portal
4.User has logged in for the first time.
5.Click on Update Account Details button
6.Select any account type (e.g., Bank, Mobile Wallet, Email Wallet)
7.Click on Cancel button",Verify that clicking the Cancel button redirects to SPAR home page.,User should be redirected back to the SPAR Home Page.,,Pass,,,,,03/05/2024
,,Thank you page,"1.Open SPAR portal
2.Click on Proceed with National ID button
3.Provide valid UIN ID and login to SPAR portal
4.User has logged in for the first time.
5.Click on Update Account Details button
6.Select any account type (e.g., Bank, Mobile Wallet, Email Wallet)
7.Click on Submit button","Verify redirection to the ""Thank You"" page after submission.","
The user should be redirected to the ""Thank You"" page.",,Pass,,,,,03/05/2024
,,,"1.Open SPAR portal
2.Click on Proceed with National ID button
3.Provide valid UIN ID and login to SPAR portal
4.User has logged in for the first time.
5.Click on Update Account Details button
6.Select any account type (e.g., Bank, Mobile Wallet, Email Wallet)
7.Click on Submit button
8. Thankyou page","Verify that the ""Thank You"" page displays the ""Thank You"" message.","The page should display a thank you message: ""Thank you, Your account information has been updated successfully.""
",,Pass,,,,,03/05/2024
,,,"1.Open SPAR portal
2.Click on Proceed with National ID button
3.Provide valid UIN ID and login to SPAR portal
4.User has logged in for the first time.
5.Click on Update Account Details button
6.Select any account type (e.g., Bank, Mobile Wallet, Email Wallet)
7.Click on Submit button
8. Thankyou page",Verify the location of the arrow button along with the thank you message.,The arrow button should be located in the right corner of the tile,,Pass,,,,,03/05/2024
,,,"1.Open SPAR portal
2.Click on Proceed with National ID button
3.Provide valid UIN ID and login to SPAR portal
4.User has logged in for the first time.
5.Click on Update Account Details button
6.Select any account type (e.g., Bank, Mobile Wallet, Email Wallet)
7.Click on Submit button
8. Thankyou page
9. Click on Arrow button","Verify the navigation to the SPAR homepage after clicking on the arrow button.
",The user should be navigated back to the SPAR homepage with the updated information.,,Pass,,,,,03/05/2024
,,,"1.Open SPAR portal
2.Click on Proceed with National ID button
3.Provide valid UIN ID and login to SPAR portal
4.User has logged in for the first time.
5.Click on Update Account Details button
6.Select any account type (e.g., Bank, Mobile Wallet, MPesa)
7.Click on Submit button
8. Thankyou page
9. Click on Arrow button","Verify the SPAR homepage after clicking on the arrow button.
",The SPAR home page should display the updated information as per the submitted account information.,,Pass,,,,,03/05/2024
SPAR-4,SPAR UI and Navigation for the existing users(2nd time users)- Update,Second time user login,"1.Open SPAR portal
2.Log in to SPAR for the first time.
3.Log out of the system.
4.Log in to SPAR for the second time.", Verify landing page after second login,The user should land on the SPAR Home page.,,Pass,,,,,03/05/2024
,,,"1.Open SPAR portal
2.Log in to SPAR for the first time.
3.Log out of the system.
4.Log in to SPAR for the second time.",Verify the appearance of the homepage after logging in.,"The page should display the user's account information with the title ""Your Account Information.""",,Pass,,,,,03/05/2024
,,,"1.Open SPAR portal
2.Log in to SPAR for the first time.
3.Log out of the system.
4.Log in to SPAR for the second time.",Verify the presence of header elements on the homepage.,"The page should contain support, contact information, language options, and the user profile on the top header of the page.",,Pass,,,,,03/05/2024
,,,"1.Open SPAR portal
2.Log in to SPAR for the first time.
3.Log out of the system.
4.Log in to SPAR for the second time
5.Update button","Verify presence of ""Update"" button",An “Update“ button should be visible at the bottom of the screen.,,Pass,,,,,03/05/2024
,,,"1.Open SPAR portal
2.Log in to SPAR for the first time.
3.Log out of the system.
4.Log in to SPAR for the second time
5.Click on update button","Verify redirection upon clicking ""modify"" button",The user should be redirected to update page.,,Pass,,,,,03/05/2024
,,Update page,"1.Open SPAR portal
2.Log in to SPAR for the first time.
3.Log out of the system.
4.Log in to SPAR for the second time
5.Click on modify button"," Verify display of ""Update Account Information"" message.","The page should display the message ""Modify Account Information"".",,Pass,,,,,03/05/2024
,,,"1.Open SPAR portal
2.Log in to SPAR for the first time.
3.Log out of the system.
4.Log in to SPAR for the second time
5.Click on modify button",Verify presence of account type options.,"The page should display options for Bank, Mobile wallet, and Email Wallet.",,Pass,,,,,03/05/2024
,,,"1.Open SPAR portal
2.Log in to SPAR for the first time.
3.Log out of the system.
4.Log in to SPAR for the second time
5.Click on modify button",Verify the presence of header elements on the homepage.,"The page should contain support, contact information, language options, and the user profile on the top header of the page.",,Pass,,,,,03/05/2024
,,,"1.Open SPAR portal
2.Log in to SPAR for the first time.
3.Log out of the system.
4.Log in to SPAR for the second time
5.Click on update button
6. Select any account type (Bank, Mobile wallet, MPesa).
7.Update the account details.
8.Click on the ""Submit"" button.", ,The user should see a successful message and be redirected to another page.,,Pass,,,,,03/05/2024
,,,"1.Open SPAR portal
2.Log in to SPAR for the first time.
3.Log out of the system.
4.Log in to SPAR for the second time
5.Click on update button
6. Select any account type (Bank, Mobile wallet, MPesa).
7.Update the account details.
8.Click on the ""Submit"" button.",Verify if the user is able to select the account type and update details.,"
Users should be able to select the account type, and the details for the selected account type should be updated accordingly.",,Pass,,,,,03/05/2024
,,,"1.Open SPAR portal
2.Log in to SPAR for the first time.
3.Log out of the system.
4.Log in to SPAR for the second time
5.Click on update button
6. Select any account type (Bank, Mobile wallet, Email Wallet).
7.Update the account details.
8.Click on the ""Cancel"" button.","Verify functionality of ""Cancel"" button",The user should be redirected back to the SPAR homepage.,,Pass,,,,,03/05/2024
,,,"1.Open SPAR portal
2.Log in to SPAR for the first time.
3.Log out of the system.
4.Log in to SPAR for the second time
5.Click on update button
6. Select account type  as Bank
7.Enter an invalid account number in the appropriate field
8.Click on the ""Submit"" button.",Verify validation for invalid account number.,"The user should see a message ""Invalid account number."" indicating that the entered account number is invalid.",,Fail,,,,,03/05/2024
,,,"1.Open SPAR portal
2.Log in to SPAR for the first time.
3.Log out of the system.
4.Log in to SPAR for the second time
5.Click on update button
6. Select account type  as M-pesa
7.Enter an invalid Email ID in the appropriate field
8.Click on the ""Submit"" button.",Verify validation for invalid email ID,"The user should see a message ""Invalid Email ID."" indicating that the entered email ID is invalid.",,Fail,,,,,03/05/2024
,,,"1.Open SPAR portal
2.Log in to SPAR for the first time.
3.Log out of the system.
4.Log in to SPAR for the second time
5.Click on update button
6. Select account type  as Mobile Wallet
7.Enter an invalid phone number in the appropriate field
8.Click on the ""Submit"" button.",Verify validation for invalid phone number.,"The user should see a message ""Invalid phone number."" indicating that the entered phone number is invalid.",,Fail,,,,,03/05/2024
,,Thank you page,"1.Open SPAR portal
2.Log in to SPAR for the first time.
3.Log out of the system.
4.Log in to SPAR for the second time
5.Click on update button
6. Select any account type (Bank, Mobile wallet, MPesa).
7.Update the account details.
8.Click on the ""Submit"" button.","Verify redirection to the ""Thank You"" page after submission.","
The user should be redirected to the ""Thank You"" page.",,Pass,,,,,03/05/2024
,,,"1.Open SPAR portal
2.Log in to SPAR for the first time.
3.Log out of the system.
4.Log in to SPAR for the second time
5.Click on update button
6. Select any account type (Bank, Mobile wallet, MPesa).
7.Update the account details.
8.Click on the ""Submit"" button.","Verify that the ""Thank You"" page displays the ""Thank You"" message.","The page should display a thank you message: ""Thank you, Your account information has been updated successfully.""
",,Pass,,,,,03/05/2024
,,,"1.Open SPAR portal
2.Log in to SPAR for the first time.
3.Log out of the system.
4.Log in to SPAR for the second time
5.Click on update button
6. Select any account type (Bank, Mobile wallet, MPesa).
7.Update the account details.
8.Click on the ""Submit"" button.",Verify the location of the arrow button along with the thank you message.,The arrow button should be located in the right corner of the tile,,Pass,,,,,03/05/2024
,,,"1.Open SPAR portal
2.Log in to SPAR for the first time.
3.Log out of the system.
4.Log in to SPAR for the second time
5.Click on update button
6. Select any account type (Bank, Mobile wallet, MPesa).
7.Update the account details.
8.Click on the ""Submit"" button
9.Click on Arrow button","Verify the navigation to the SPAR homepage after clicking on the arrow button.
",The user should be navigated back to the SPAR homepage with the updated information.,,Pass,,,,,03/05/2024
,,,"1.Open SPAR portal
2.Log in to SPAR for the first time.
3.Log out of the system.
4.Log in to SPAR for the second time
5.Click on update button
6. Select any account type (Bank, Mobile wallet, MPesa).
7.Update the account details.
8.Click on the ""Submit"" button
9.Click on Arrow button","Verify the SPAR homepage after clicking on the arrow button.
",The SPAR home page should display the updated information as per the submitted account information.,,Pass,,,,,03/05/2024
SPAR-5,SPAR UI User Profile page,User Profile Picture,"1.Open SPAR portal
2.Click on Proceed with National ID button
3.Provide valid UIN ID and login to SPAR portal
4.Click on User Profile picture
5.Select My Profile option",Verify display of designated area for user profile picture, It should have a designated area on the left side of the profile page.,,Pass,,,,,03/05/2024
,,,"1.Open SPAR portal
2.Click on Proceed with National ID button
3.Provide valid UIN ID and login to SPAR portal
4.Click on User Profile picture
5.Select My Profile option",Verify that the user profile picture is displayed if the user has uploaded one.,The designated area on the left side of the user profile page should display the uploaded profile picture.,,Pass,,,,,03/05/2024
,,,"1.Open SPAR portal
2.Click on Proceed with National ID button
3.Provide valid UIN ID and login to SPAR portal
4.Click on User Profile picture
5.Select My Profile option","Verify that the user profile picture is blank, if the user has not uploaded one.",The designated area on the left side of the user profile page should remain blank as no profile picture has been uploaded.,,Pass,,,,,03/05/2024
,,User Profile Details,"1.Open SPAR portal
2.Click on Proceed with National ID button
3.Provide valid UIN ID and login to SPAR portal
4.Click on User Profile picture
5.Select My Profile option
6.Profile Details", Verify Display of First Name and Last Name,The user's first name and last name should be displayed at the top beside the user profile.,,Pass,,,,,03/05/2024
,,,"1.Open SPAR portal
2.Click on Proceed with National ID button
3.Provide valid UIN ID and login to SPAR portal
4.Click on User Profile picture
5.Select My Profile option
6.Profile Details", Verify Display of Phone Number and Email,The phone number and email associated with the user's account should be displayed below the first name and last name.,,Pass,,,,,03/05/2024
,,,"1.Open SPAR portal
2.Click on Proceed with National ID button
3.Provide valid UIN ID and login to SPAR portal
4.Click on User Profile picture
5.Select My Profile option
6.Profile Details",Verify Display of Date of Birth and Gender,The date of birth and gender of the user should be displayed below the phone number and email.,,Pass,,,,,03/05/2024
,,,"1.Open SPAR portal
2.Click on Proceed with National ID button
3.Provide valid UIN ID and login to SPAR portal
4.Click on User Profile picture
5.Select My Profile option
6.Profile Details",Verify Display of Detailed Address,"The detailed address of the user including locality, street, apartment, country, and postal code should be displayed at the bottom of the page.",,Fail,,,,,03/05/2024
,,,"1.Open SPAR portal
2.Click on Proceed with National ID button
3.Provide valid UIN ID and login to SPAR portal
4.Click on User Profile picture
5.Select My Profile option
6.Profile Details",Verify Presence of Header Elements,"The page should contain support, contact information, language options, and the user profile on the top header of the page.",,Pass,,,,,03/05/2024
,,,"1.Open SPAR portal
2.Click on Proceed with National ID button
3.Provide valid UIN ID and login to SPAR portal
4.Click on User Profile picture
5.Select My Profile option
6.Profile Details",Verify inability to Edit or Delete Information.,The user should not be able to edit or delete any of the information displayed on the page.,,Pass,,,,,03/05/2024
,,Back Arrow button,"1.Open SPAR portal
2.Click on Proceed with National ID button
3.Provide valid UIN ID and login to SPAR portal
4.Click on User Profile picture
5.Select My Profile option
6.Back arrow button",Verify the Back arrow button on the profile page.,There should be a back arrow button on the page for redirecting to the previous page.,,Pass,,,,,03/05/2024
,,,"1.Open SPAR portal
2.Click on Proceed with National ID button
3.Provide valid UIN ID and login to SPAR portal
4.Click on User Profile picture
5.Select My Profile option
6.Click on Back arrow button", Verify Functionality of Back Arrow,"The profile page/window should be closed, and the user should be directed back to the previous page.",,Pass,,,,,03/05/2024
,,,"1.Open SPAR portal
2.Click on Proceed with National ID button
3.Provide valid UIN ID and login to SPAR portal
4.Click on User Profile picture
5.Select My Profile option
6.Back arrow button",Verify that  the ability to access the profile page from different pages.,The user should be able to access the profile page from any page within the application.,,Pass,,,,,03/05/2024
,,,"1.Open SPAR portal
2.Click on Proceed with National ID button
3.Provide valid UIN ID and login to SPAR portal
4.Click on User Profile picture
5.Select My Profile option
6.Click on Back arrow button",Verify Functionality of Back Arrow,"The profile page/window should be closed, and the user should be directed back to the same previous page they were on before accessing the profile page.",,Pass,,,,,03/05/2024
```
