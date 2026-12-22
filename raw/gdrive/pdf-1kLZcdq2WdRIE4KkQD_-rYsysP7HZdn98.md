<!--
gdrive_id: 1kLZcdq2WdRIE4KkQD_-rYsysP7HZdn98
gdrive_kind: pdf
source_url: https://drive.google.com/file/d/1kLZcdq2WdRIE4KkQD_-rYsysP7HZdn98/view
fetched_at: 2026-07-20T10:08:19.593Z
referenced_from:
  - (inside folder 12phue7q_DeP75APfrQtDV7G9optZx6rS)
-->
Application Penetration Re-Test
Report
for OpenG2P – Social Registry
June 18, 2025.

-- 1 of 13 --

WEB APPLICATION PENETRATION RE-TEST REPORT
Proprietary and confidential information. © 2025 GHSC. 2
Table of Contents
Executive Summary 3
Assumptions and constraints 4
Objectives and scope 5
Findings rating methodology 6
Application rating methodology 7
Findings summary 8
Conclusion 8
Project team 8
Detailed Analysis and Breakdown 9
Detailed conclusion 9
Detailed findings table 9
Finding details 9
Critical-risk findings 9
High-risk findings 10
Medium-risk findings 10
Low-risk findings Error! Bookmark not defined.
Informational findings 12
Methodology 12

-- 2 of 13 --

WEB APPLICATION PENETRATION RE-TEST REPORT
Proprietary and confidential information. © 2025 GHSC. 3
Executive Summary
Founded in 2023 and headquartered in Banglore, India, OpenG2P enables governments and humanitarian
organizations to deliver critical social benefits directly to those who need them. OpenG2P contracted with
GHSC to perform a web application-oriented penetration test against a defined environment to assist in
discovering flaws and weaknesses. Testing was performed per industry best practices and focused upon the
Open Web Application Security Project’s (OWASP) top vulnerabilities, which represent industry consensus on
the most critical security risks to web applications along with general security best practices testing. The test
against the client-provided environment occurred between Feb 24, 2025 and March 10, 2025.
OpenG2P engaged with GHSC during March 2025 with the goal of understanding the key risks for OpenG2P
as viewed from an attacker’s perspective. As such, GHSC has conducted a penetration test to identify
vulnerabilities within OpenG2P. In May 2025, GHSC conducted a retest to evaluate the effectiveness of the
remediations implemented by OpenG2P. Retest was completed between 2025-05-19 and 2025-06-05.
GHSC initially identified a total of 20 security vulnerabilities during the assessment phase of the Social Registry
application. Following the implementation of remediation measures by the OpenG2P team and subsequent
retesting and JIRA review by GHSC, 19 of these vulnerabilities were successfully resolved or acknowledged
with a clear rationale. However, 1 issue (Low-risk) remained unresolved or were acknowledged as a risk
acceptance and will require further attention or continued monitoring to fully mitigate the associated risks.
0
(-2)
Info
1
(-10)
Low
0
(-5)
Medium
0
(-2)
High
0
Critical

-- 3 of 13 --

WEB APPLICATION PENETRATION RE-TEST REPORT
Proprietary and confidential information. © 2025 GHSC. 4
Company background
GHSC provides the expertise you need to enhance your security posture, reduce your risk and facilitate
compliance efforts. Our team of practitioners are seasoned, highly-certified security and compliance veterans
committed to customer success and ensuring that our customers’ security and compliance goals are met or
exceeded. Our services span the spectrum of information security and compliance, from security strategy and
governance to technical testing and compliance readiness. Our many years of experience and sole focus on
client success make us a valuable partner for any company.
GH Solutions Consultants (GHSC) was founded in 2018 by Hlashila Godfrey Kutumela, a seasoned expert in
cybersecurity and digital transformation. The firm offers a comprehensive suite of IT consulting services,
including AI cyber-solutions, fintech support, cybersecurity, digital transformation, software development, and
digital infrastructure. GHSC's team comprises experienced professionals dedicated to providing innovative and
secure digital solutions tailored to meet the unique needs of their clients. Over the years, GHSC has built a
robust track record, delivering technology due diligence support to global clients, offering cybersecurity
advisory services to major European supply chain companies, and providing fintech and cybersecurity services
to Africa's first mobile money interoperable company.
Assumptions and constraints
The project scope, as defined in the Statement of Work, outlines the depth of these evaluation activities. The
security assessment was conducted in a manner designed to be as thorough as possible. All scans were
performed with “safe checks enabled.” Potentially destructive tests, such as Denial of Service (DoS) attacks,
were not performed. However, given the nature of the security tests, system availability can be, and sometimes
is, affected.
Manual testing was performed to provide a deep-dive analysis and validate automated scan results.
Nevertheless, some documented vulnerabilities may be false positives. Likewise, existing vulnerabilities may
not have been reported due to limitations in testing tools, time boundaries, deltas between the tested systems
and the production environment, and/or limitation in scope.
GHSC believes the statements made in this document provide an accurate assessment of OpenG2P’s current
security as it relates to the scope of the assessment. As environments change, and new vulnerabilities are
made public, an organization’s overall security posture will change. Such changes may affect the validity of this
assessment. Therefore, the findings described in this report describe a “snapshot” in time.

-- 4 of 13 --

WEB APPLICATION PENETRATION RE-TEST REPORT
Proprietary and confidential information. © 2025 GHSC. 5
Objectives and scope
Prior to testing, OpenG2P provided GHSC with the application URL(s) and corresponding user credentials. The
scope of the penetration test was limited to the URL(s) provided, and other services running on this specified
host(s). The penetration test was conducted from two views. First, as an unauthenticated attacker and second,
as an authenticated user. The URLs provided are listed below:
⚫ https://socialregistry.explore.openg2p.org/
⚫ https://opensearch-logging-sr.explore.openg2p.org/app/home#/
⚫ https://opensearch-reporting-sr.explore.openg2p.org/app/home#/
⚫ https://minio-sr.explore.openg2p.org/
⚫ https://odk.explore.openg2p.org/#/login?next=/
⚫ https://esignet.explore.openg2p.org/
⚫ https://superset.explore.openg2p.org/superset/welcome/
⚫ https://kafka-reporting-sr.explore.openg2p.org/
⚫ https://beneficiary.explore.openg2p.org/selfservice/en/login
Module Account Password Permission granted
Keycloak (SR, PBMS) test@openg2p.org yEAR=dMYjg1tCXno Admin
SR MinIO Admin yEAR=dMYjg1tCXno Admin
Normal User Testuser Hellotest@123 User with no
permissions
ODK test@openg2p.org yEAR=dMYjg1tCXno Admin
Using a mixture of techniques and scanning tools, the URL(s) were assessed for occurrences of published top
vulnerabilities:
1. Injection
2. Broken authentication
3. Sensitive data exposure
4. XML external entities (XXE)
5. Broken access control
8. Missing function-level access control
9. Insecure deserialization
10. Insufficient logging and monitoring
11. Insecure direct object references
12. Cross-site request forgery (CSRF)

-- 5 of 13 --

WEB APPLICATION PENETRATION RE-TEST REPORT
Proprietary and confidential information. © 2025 GHSC. 6
6. Security misconfigurations
7. Cross-site scripting (XSS)
13. Unvalidated redirects and forwards
14. Components with known vulnerabilities
Findings rating methodology
GHSC determines the risk posed by vulnerabilities based on three main criteria: risk to users, risk to
infrastructure and attack complexity.
Risk to users is how a vulnerability may impact users of the network, or any applications hosted on the network,
and their data. Low-risk issues may only affect single users or non-critical data, while high-risk vulnerabilities
may be able to easily compromise data on large numbers of users or highly sensitive data, such as payment
card information.
Risk to infrastructure measures the impact of a vulnerability to the hardware, network and hosts on the network.
Low-risk findings could involve possible service impacts given a large-scale denial of service attack, which
GHSC would not simulate. High-risk vulnerabilities would include flaws that would allow an attacker to execute
code on the server, or an easily triggered denial of service condition.
Attack complexity gauges how difficult it would be for an attacker to execute an attack against users or
infrastructure. Some attacks require specific conditions be met for a successful attack (for example, a certain
network posture, such as the ability to man-in-the-middle a victim) or access to a prohibitively large amount of
computing resources. A higher attack complexity will lower the risk of a finding.
The overall risk rating for the finding is a sum of the above criteria to give an overall risk posed by the
vulnerability. This gives an at-a-glance indication of the risk posed to your organization to help easily
understand the issue and prioritize remediation efforts.

-- 6 of 13 --

WEB APPLICATION PENETRATION RE-TEST REPORT
Proprietary and confidential information. © 2025 GHSC. 7
Application rating methodology
Current application risk: A
D
The application contains security flaws that require immediate remediation and pose a
severe risk to users or infrastructure. Vulnerabilities are easy to exploit over the network
and lead to significant compromise of user data or the ability to gain access to underlying
infrastructure, likely without any form of authentication. Multiple vulnerabilities in the same
functionality of the application, or attacks that can be chained together may increase the
overall risk posed by the application.
C
High-risk applications contain security flaws which should receive priority attention. These
flaws can be directly exploited to attack users or infrastructure; however, some
constraints may impact the ease of attack. Authentication or a specific network posture
may be necessary to exploit the vulnerabilities. Multiple vulnerabilities in the same
functionality of the application, or attacks that can be chained together may increase
the overall risk posed by the application.
B
Medium-risk applications do not contain major security flaws but may contain issues
which should be considered for remediation in the near future. Vulnerabilities may present
limited vectors for attack or may pose significant difficulty for an attacker to successfully
exploit. Multiple vulnerabilities in the same functionality of the application, or attacks that
can be chained together may increase the overall risk posed by the application.
A
Low-risk applications present a limited attack surface and contain no significantly
exploitable flaws; however, some security best practices may not be followed.
A+
The application was found to contain no major security flaws and adheres strongly to
industry best practices for security.

-- 7 of 13 --

WEB APPLICATION PENETRATION RE-TEST REPORT
Proprietary and confidential information. © 2025 GHSC. 8
Findings summary
Severity Identified Remediated Remaining
Critical 0 0 0
High 2 2 0
Medium 5 5 0
Low 11 10 1
Informational 2 2 0
Totals 20 19 1
Conclusion
GHSC has successfully completed the application assessment of the URL(s) defined in the scope.
We recommend that the issues contained in this report be evaluated to decide if changes are needed. We
would like to thank OpenG2P for their assistance in making the assessment go smoothly and for the
opportunity to help the organization assess and improve its security posture.
Project team
The following team members were involved in this assessment:
Team Member Role Contact Information
Kerlyn Manyi Associate kerlyn.manyi@ghsc.co.za
Yash Sancheti Associate yash.sancheti@ghsc.co.za
Godfrey Kutumela Project Manager Godfrey.kutumela@ghsc.co.za

-- 8 of 13 --

WEB APPLICATION PENETRATION RE-TEST REPORT
Proprietary and confidential information. © 2025 GHSC. 9
Detailed Analysis and Breakdown
Detailed conclusion
GHSC has successfully completed the re-test of the OpenG2P Social Registry application. The re-assessment
aimed to verify the remediation status of the 20 vulnerabilities initially identified.
The re-test confirmed that 19 vulnerabilities have been effectively remediated or have had their risk formally
accepted with justification by the OpenG2P team. However, three issues remain:
• One Low-risk vulnerability:
o Weak input validation (JIRA G2P-3160) remains, with the OpenG2P team acknowledging the
behavior and accepting the risk due to the application's context as an admin-facing portal.
These remaining issues, particularly the Medium-risk items, should be prioritized for further remediation to
ensure the confidentiality, integrity, and availability of the data handled by the Social Registry application. We
recommend that OpenG2P continue to evaluate the issues contained in this report and implement a
remediation plan for the outstanding findings. We appreciate OpenG2P's commitment to security and their
cooperation throughout this engagement.
Detailed findings table
Severity: LOW
Issues ID# Description
1 Weak Input Validation
Finding details
Critical-risk findings
None.

-- 9 of 13 --

WEB APPLICATION PENETRATION RE-TEST REPORT
Proprietary and confidential information. © 2025 GHSC. 10
High-risk findings
None
Medium-risk findings
None
Issue #1: Weak Input Validation
Retest Status: NOT REMEDIATED (RISK ACKNOWLEDGED)
Attributes Overall Risk: Low
User Risk: Low
Infrastructure Risk: Low
Attack Complexity: High
Description We discovered that the application allows potentially dangerous characters in some
user inputs and does not encode these characters when returning them. These
characters, such as “<” and “>” can be used to craft cross-site scripting attacks.
While these characters are allowed, they are not handled in an unsafe way that would
lead to a successful attack. However, future changes to the application, or other less
secure applications that process this data may cause issues in the future.
[[This is a systemic issue, and most fields that accept user input allow these
characters.]]
Affected
Location
https://socialregistry.explore.openg2p.org/

-- 10 of 13 --

WEB APPLICATION PENETRATION RE-TEST REPORT
Proprietary and confidential information. © 2025 GHSC. 11
Evidence
User input that includes potentially dangerous characters is returned unencoded.
Remediation Obtain or renew the TLS certificate to ensure the serial number is strictly positive,
preventing future incompatibility issues.
References Original Remediation
Encode all output for an added layer of protection against cross-site scripting attacks.
Where possible, employ character whitelists and don’t allow special characters such as
“<” and “>” where they aren’t needed. This should be done server-side to prevent the
user from bypassing client-side controls.
Retest Observations / Developer Comments (JIRA G2P-3160)
The JIRA ticket G2P-3160 for this issue is marked as "Open."
A comment from Shibu Narayanan (May 5, 2025) states: "The content below is returned
from the Odoo backend and displayed on the page. All rendered output is escaped by
default, ensuring that HTML special characters (e.g., <, >) are displayed safely, except
when used inside input fields where raw text is expected. This is an admin-facing portal
with access restricted to a limited and trusted set of internal users. As such, input
validation has been scoped accordingly, with basic validation applied where necessary."
Retest Recommendation
The OpenG2P team has acknowledged this behavior and accepted the associated risk,
justifying it by the nature of the Odoo backend's default escaping and the application's
context as an admin-facing portal with trusted users. While Odoo’s default escaping
offers a degree of protection, the original concern about systemic allowance of special
characters and potential future risks if data is processed by other systems or if contexts
change remains.
This finding is considered NOT REMEDIATED from a technical perspective, but the risk
has been ACKNOWLEDGED by OpenG2P. No further action is mandated if this risk
acceptance is aligned with OpenG2P's security policy. However, continued vigilance is
advised if the application's scope or user base expands.

-- 11 of 13 --

WEB APPLICATION PENETRATION RE-TEST REPORT
Proprietary and confidential information. © 2025 GHSC. 12
Informational findings
None.
Methodology
GHSC uses a combination of automated and manual analysis to perform a rigorous assessment of the
environment under the scope of this report. In addition to the tests and supporting evidence presented in prior
sections, we leverage published OWASP testing protocols, such as those listed below:
• Information gathering
• Configuration and deployment
• Management testing
• Identity management testing
• Authentication testing
• Authorization testing
• Session management testing
• Input validation testing
• Error handling
• Cryptography
• Business logic testing
• Client-side testing
Tools and technology
GHSC uses a variety of testing tools and technologies to perform automated analysis of client environments.
Below is a list of the major tools used for testing:
• Burp Proxy Pro
(https://portswigger.net/bur
p)
• Nikto (https://cirt.net/Nikto2)
• Nmap (https://nmap.org/)
• Testssl.sh
(https://testssl.sh/)
• sqlmap (http://sqlmap.org/)
• curl (https://curl.haxx.se/)
• openssl s_client
(https://www.openssl.org/docs/manmaster/man1/s_client.ht
ml)

-- 12 of 13 --

WEB APPLICATION PENETRATION RE-TEST REPORT
Proprietary and confidential information. © 2025 GHSC. 13
Goals and objectives
The goals and objectives of the assessment are as follows:
• Identify “alive” hosts on the network using scanning automation
• Identify open ports on hosts serving content to the Internet
• Discover applicable servers via banners
• Perform research on servers, host operating systems, and other applicable attack vectors to perform
additional analysis
• Identify vulnerabilities in system services or operating systems in a manual and automated fashion
while operating in “passive” mode
• Validate vulnerabilities to provide evidence and remove false positives
• Inventory and prioritize vulnerabilities based on real-world security risk
• Identify remediation steps for vulnerabilities
• Report on all of the above steps

-- 13 of 13 --
