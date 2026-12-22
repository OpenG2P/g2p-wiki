<!--
gdrive_id: 1sZuIvgsq2bPnQK69Al8R5H7vDWQRI3nF
gdrive_kind: pdf
source_url: https://drive.google.com/file/d/1sZuIvgsq2bPnQK69Al8R5H7vDWQRI3nF/view
fetched_at: 2026-07-20T10:08:19.593Z
referenced_from:
  - (inside folder 12phue7q_DeP75APfrQtDV7G9optZx6rS)
-->
Application Penetration 	Re-Test
Report
for OpenG2P 	– 	G2P Bridge API
June 5, 2025.

-- 1 of 12 --

WEB APPLICATION PENETRATION RE-TEST REPORT
Proprietary and confidential information. © 2025 GHSC. 	2
Table of Contents
Executive Summary 	3
Assumptions and constraints 	4
Objectives and scope 	5
Findings rating methodology 	6
Application rating methodology 	7
Findings summary 	8
Conclusion 	8
Project team 	8
Detailed Analysis and Breakdown 	9
Detailed conclusion 	9
Detailed findings table 	10
Finding details 	10
Critical-risk findings 	10
High-risk findings 	10
Medium-risk findings 	10
Informational findings 	10
Methodology 	11

-- 2 of 12 --

WEB APPLICATION PENETRATION RE-TEST REPORT
Proprietary and confidential information. © 2025 GHSC. 	3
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
GHSC initially identified a total of 7 security vulnerabilities during the assessment phase of the G2P Bridge API.
Following the implementation of remediation measures by the OpenG2P team and subsequent retesting and
JIRA review by GHSC, all 7 of these vulnerabilities were successfully resolved.
0
Info
0
Low
0
(-6)
Medium
0
(-1)
High
0
Critical

-- 3 of 12 --

WEB APPLICATION PENETRATION RE-TEST REPORT
Proprietary and confidential information. © 2025 GHSC. 	4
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

-- 4 of 12 --

WEB APPLICATION PENETRATION RE-TEST REPORT
Proprietary and confidential information. © 2025 GHSC. 	5
Objectives and scope
Prior to testing, OpenG2P provided GHSC with the application URL(s) and corresponding user credentials. The
scope of the penetration test was limited to the URL(s) provided, and other services running on this specified
host(s). The penetration test was conducted from two views. First, as an unauthenticated attacker and second,
as an authenticated user. The URLs provided are listed below:
l 	https://g2p-bridge.explore.openg2p.org/api/g2p-bridge/docs
l 	https://github.com/OpenG2P/openg2p-g2p-bridge
Using a mixture of techniques and scanning tools, the URL(s) were assessed for occurrences of published top
vulnerabilities:
1. 	Injection
2. 	Broken authentication
3. 	Sensitive data exposure
4. 	XML external entities (XXE)
5. 	Broken access control
6. 	Security misconfigurations
7. 	Cross-site scripting (XSS)
8. 	Missing function-level access control
9. 	Insecure deserialization
10. 	Insufficient logging and monitoring
11. 	Insecure direct object references
12. 	Cross-site request forgery (CSRF)
13. 	Unvalidated redirects and forwards
14. 	Components with known vulnerabilities

-- 5 of 12 --

WEB APPLICATION PENETRATION RE-TEST REPORT
Proprietary and confidential information. © 2025 GHSC. 	6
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

-- 6 of 12 --

WEB APPLICATION PENETRATION RE-TEST REPORT
Proprietary and confidential information. © 2025 GHSC. 	7
Application rating methodology
Current application risk: A+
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

-- 7 of 12 --

WEB APPLICATION PENETRATION RE-TEST REPORT
Proprietary and confidential information. © 2025 GHSC. 	8
Findings summary
Severity 	Identified 	Remediated 	Remaining
Critical 	0 	0 	0
High 	1 	1 	0
Medium 	6 	6 	0
Low 	0 	0 	0
Informational 	0 	0 	0
Totals 	7 	7 	0
Conclusion
GHSC has successfully completed the application assessment of the URL(s) defined in the scope.
We recommend that the issues contained in this report be evaluated to decide if changes are needed. We
would like to thank OpenG2P for their assistance in making the assessment go smoothly and for the
opportunity to help the organization assess and improve its security posture.
Project team
The following team members were involved in this assessment:
Team Member 	Role 	Contact Information
Kerlyn Manyi 	Associate 	kerlyn.manyi@ghsc.co.za
Yash Sancheti 	Associate 	yash.sancheti@ghsc.co.za
Godfrey Kutumela 	Project Manager 	Godfrey.kutumela@ghsc.co.za

-- 8 of 12 --

WEB APPLICATION PENETRATION RE-TEST REPORT
Proprietary and confidential information. © 2025 GHSC. 	9
Detailed Analysis and Breakdown
Detailed conclusion
GHSC has successfully completed the re-test of the OpenG2P G2P Bridge API. The re-assessment aimed to
verify the remediation status of the 7 vulnerabilities initially identified (1 High-risk, 6 Medium-risk).
The re-test, based on a review of the JIRA tickets and developer comments detailing the fixes, confirmed that
all 7 vulnerabilities have been effectively remediated by the OpenG2P team. These remediations include the
implementation of JWT-based authentication, cryptographic verification of signatures (or removal of unused
signature fields), file size and type restrictions for uploads, and the introduction of database-level locks to
prevent race conditions. IDs are now also being generated or validated more robustly.
As all identified vulnerabilities have been addressed, the G2P Bridge API is now considered to have a strong
security posture in relation to the findings of this assessment. We appreciate OpenG2P's commitment to
resolving these issues promptly and comprehensively.

-- 9 of 12 --

WEB APPLICATION PENETRATION RE-TEST REPORT
Proprietary and confidential information. © 2025 GHSC. 	10
Detailed findings table
None
Finding details
Critical-risk findings
None.
High-risk findings
None.
Medium-risk findings
None.
Informational findings
None.

-- 10 of 12 --

WEB APPLICATION PENETRATION RE-TEST REPORT
Proprietary and confidential information. © 2025 GHSC. 	11
Methodology
GHSC uses a combination of automated and manual analysis to perform a rigorous assessment of the
environment under the scope of this report. In addition to the tests and supporting evidence presented in prior
sections, we leverage published OWASP testing protocols, such as those listed below:
• 	Information gathering
• 	Configuration and deployment
• 	Management testing
• 	Identity management testing
• 	Authentication testing
• 	Authorization testing
• 	Session management testing
• 	Input validation testing
• 	Error handling
• 	Cryptography
• 	Business logic testing
• 	Client-side testing
Tools and technology
GHSC uses a variety of testing tools and technologies to perform automated analysis of client environments.
Below is a list of the major tools used for testing:
• 	Burp Proxy Pro
(https://portswigger.net/bur
p)
• 	Nikto (https://cirt.net/Nikto2)
• 	Nmap (https://nmap.org/)
• 	Testssl.sh
(https://testssl.sh/)
• 	sqlmap (http://sqlmap.org/)
• 	curl (https://curl.haxx.se/)
• 	openssl s_client
(https://www.openssl.org/docs/manmaster/man1/s_client.ht
ml)
Goals and objectives
The goals and objectives of the assessment are as follows:
• 	Identify “alive” hosts on the network using scanning automation

-- 11 of 12 --

WEB APPLICATION PENETRATION RE-TEST REPORT
Proprietary and confidential information. © 2025 GHSC. 	12
• 	Identify open ports on hosts serving content to the Internet
• 	Discover applicable servers via banners
• 	Perform research on servers, host operating systems, and other applicable attack vectors to perform
additional analysis
• 	Identify vulnerabilities in system services or operating systems in a manual and automated fashion
while operating in “passive” mode
• 	Validate vulnerabilities to provide evidence and remove false positives
• 	Inventory and prioritize vulnerabilities based on real-world security risk
• 	Identify remediation steps for vulnerabilities
• 	Report on all of the above steps

-- 12 of 12 --
