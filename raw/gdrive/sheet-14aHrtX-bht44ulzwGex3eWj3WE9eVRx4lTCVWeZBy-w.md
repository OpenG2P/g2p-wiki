<!--
gdrive_id: 14aHrtX-bht44ulzwGex3eWj3WE9eVRx4lTCVWeZBy-w
gdrive_kind: spreadsheet
source_url: https://docs.google.com/spreadsheets/d/14aHrtX-bht44ulzwGex3eWj3WE9eVRx4lTCVWeZBy-w/edit
fetched_at: 2026-07-20T10:08:19.593Z
referenced_from:
  - gitbook/spar/development/testing/performance-testing/mapper/README.md
  - (inside folder 1754-GfN5EkYPgRAd_cDrWp2HwZI6ggou)
-->
```csv
Mapper POD configuration,,,,,Postgres POD configuration,,,,,,,,
"cpu
reserve","cpu
limit","memory
reserve","memory
limit",# of PODs,"cpu
reserve","cpu
limit","memory
reserve","memory
limit",# of PODs,"# of ids
per API","api requests
concurrent","requests 
per second","# of ids served
per second"
0.250 cpu,"2 cpu

100% throttle",1 GB,"2 GB

100 % throttle
2 GB",1,0.25 cpu,1 cpu,1 GB,2.5 GB,1,"1,000",4,10,"10,000"
,,,,,,,,,,"2,000",4,5.4,"10,800"
,,,,,,,,,,"5,000",4,2.2,"11,000"
,,,,,,,,,,"10,000",4,1.1,"11,000"
,,,,,,,,,,,,,
0.250 cpu,"2 cpu

100% throttle
4 cpu",1 GB,"2 GB

100 % throttle
4 GB",2,0.25 cpu,1 cpu,1 GB,2.5 GB,1,"1,000",14,26.2,"26,200"
,,,,,,,,,,"2,000",14,13.2,"26,400"
,,,,,,,,,,"5,000",14,5.2,"26,000"
,,,,,,,,,,"10,000",26,1.6,"16,000"
,,,,,,,,,,,,,
0.250 cpu,"2 cpu

100% throttle
6 cpu",1 GB,"2 GB

100 % throttle
6 GB",4,0.25 cpu,1 cpu,1 GB,2.5 GB,1,"1,000",22,32.1,"32,100"
,,,,,,,,,,"2,000",24,16.3,"32,600"
,,,,,,,,,,"5,000",24,6.8,"34,000"
,,,,,,,,,,"10,000",22,2.1,"21,000"
```
