export const seedIncidents = [
  { id:'INC-2048', title:'Unusual authentication pattern', source:'IAM / EU-West', severity:'High', status:'Investigating', time:'2 min ago', asset:'auth-gateway-02', detail:'Multiple failed sign-in attempts followed by a successful session from a new device fingerprint.', owner:'M. Chen', score:87 },
  { id:'INC-2047', title:'Unexpected outbound DNS volume', source:'DNS / US-East', severity:'Medium', status:'Open', time:'8 min ago', asset:'resolver-01', detail:'A workstation generated a DNS request rate above its 7-day baseline.', owner:'Unassigned', score:64 },
  { id:'INC-2046', title:'Endpoint policy drift detected', source:'EDR / AP-South', severity:'Low', status:'Resolved', time:'19 min ago', asset:'workstation-118', detail:'A local endpoint policy differs from the approved security baseline.', owner:'A. Patel', score:28 },
  { id:'INC-2045', title:'Suspicious mailbox rule created', source:'Email / EU-West', severity:'Critical', status:'Investigating', time:'27 min ago', asset:'mailbox-finance-04', detail:'A forwarding rule was created outside the normal administrative workflow.', owner:'S. Rivera', score:96 },
  { id:'INC-2044', title:'Unrecognized device enrollment', source:'MDM / US-West', severity:'Medium', status:'Open', time:'42 min ago', asset:'device-enroll-api', detail:'A new device registration does not match the organization inventory record.', owner:'J. Williams', score:58 },
];
export const seedEvents = [
  {id:1,time:'12:34:08.291',type:'AUTH_ANOMALY',severity:'HIGH',source:'auth-gateway-02',destination:'identity-service',message:'Authentication velocity threshold exceeded',region:'Frankfurt, DE'},
  {id:2,time:'12:33:59.044',type:'DNS_VOLUME',severity:'MEDIUM',source:'workstation-118',destination:'resolver-01',message:'DNS request rate above baseline',region:'Virginia, US'},
  {id:3,time:'12:33:42.819',type:'POLICY_DRIFT',severity:'LOW',source:'endpoint-118',destination:'policy-engine',message:'Endpoint configuration mismatch',region:'Mumbai, IN'},
  {id:4,time:'12:33:21.505',type:'MAIL_RULE',severity:'CRITICAL',source:'mailbox-finance-04',destination:'mail-protection',message:'Unexpected forwarding rule created',region:'London, UK'},
  {id:5,time:'12:32:58.112',type:'DEVICE_ENROLL',severity:'MEDIUM',source:'device-enroll-api',destination:'mdm-controller',message:'Unknown device enrollment request',region:'Oregon, US'},
  {id:6,time:'12:32:41.700',type:'TLS_CERT',severity:'LOW',source:'edge-proxy-03',destination:'certificate-monitor',message:'Certificate renewal window approaching',region:'Singapore, SG'},
  {id:7,time:'12:32:16.230',type:'PRIVILEGE_CHANGE',severity:'HIGH',source:'admin-console',destination:'directory-service',message:'Privileged role modification requires review',region:'Dublin, IE'},
];
export const indicators = [
  {value:'198.51.100.24',kind:'IPv4',risk:'High',confidence:92,verdict:'Suspicious',lastSeen:'Today, 12:31',note:'Documentation-only TEST-NET indicator. No live reputation lookup performed.'},
  {value:'203.0.113.77',kind:'IPv4',risk:'Medium',confidence:71,verdict:'Needs review',lastSeen:'Today, 12:18',note:'Documentation-only TEST-NET indicator. No live reputation lookup performed.'},
  {value:'example-login.invalid',kind:'Domain',risk:'Low',confidence:28,verdict:'Unverified',lastSeen:'Today, 11:54',note:'Reserved invalid domain used for training. No DNS request performed.'},
  {value:'192.0.2.140',kind:'IPv4',risk:'Critical',confidence:98,verdict:'Simulated malicious',lastSeen:'Today, 11:42',note:'Documentation-only TEST-NET indicator. This label is synthetic training data.'},
];
export const missions = [
  {id:'LAB-01',title:'Phishing triage',level:'Beginner',duration:'5 min',points:100,description:'Review a suspicious email report, identify warning signs, and recommend a safe containment action.',steps:[
    {q:'The sender domain differs from the organization domain by one character. What should you do?',a:['Click the link to verify','Treat it as suspicious and inspect headers in a safe workflow','Forward it to every employee'],correct:1,why:'Lookalike sender domains are a common social-engineering signal. Do not open links or attachments.'},
    {q:'Which evidence is most useful to preserve first?',a:['Original message and full headers','A screenshot only','The sender display name'],correct:0,why:'Preserve the original message and headers so the investigation retains routing and authentication metadata.'},
    {q:'What is the safest immediate response?',a:['Reply to the sender','Quarantine the message and report it through approved channels','Download the attachment in a normal session'],correct:1,why:'Quarantine through approved mail controls and follow the organization incident process.'}
  ]},
  {id:'LAB-02',title:'Suspicious login investigation',level:'Intermediate',duration:'8 min',points:150,description:'Analyze a fictional identity alert and decide whether the session requires containment.',steps:[
    {q:'A successful login follows many failures from a new device. What is the strongest signal?',a:['The new browser theme','The failure-to-success sequence and unfamiliar device context','The user agent font'],correct:1,why:'Correlate authentication sequence, device reputation, geolocation plausibility, and user history.'},
    {q:'What should an analyst check next?',a:['Identity provider logs and MFA result','The public company website','Unrelated workstation wallpapers'],correct:0,why:'Identity provider logs and MFA evidence help establish whether the session is legitimate.'},
    {q:'The user confirms the login was not theirs. What response is appropriate?',a:['Ignore the alert','Follow the approved account containment and credential reset process','Attempt to access the account yourself'],correct:1,why:'Use the established incident-response process to revoke sessions, secure credentials, and notify the user.'}
  ]},
  {id:'LAB-03',title:'Endpoint alert analysis',level:'Advanced',duration:'10 min',points:200,description:'Interpret a fictional endpoint detection alert and build a defensible investigation plan.',steps:[
    {q:'An endpoint reports an unsigned process launched from a user-writable temporary directory. What is the best next step?',a:['Run the file to see what happens','Collect endpoint telemetry and verify process lineage in the EDR console','Delete every file in the directory'],correct:1,why:'Use trusted telemetry and process lineage to investigate without executing unknown code.'},
    {q:'What context helps prioritize this alert?',a:['Asset criticality, process ancestry, user context, and correlated events','Monitor brightness','Keyboard layout'],correct:0,why:'Risk is assessed from business impact plus technical evidence and correlated activity.'},
    {q:'How should the analyst proceed if compromise is plausible?',a:['Use approved isolation and evidence-preservation procedures','Disable all network protections','Share the sample publicly'],correct:0,why:'Contain through authorized EDR controls and preserve evidence for the response team.'}
  ]}
];
export const traffic = Array.from({length:24},(_,i)=>({time:`${String(i).padStart(2,'0')}:00`,events:Math.round(18+Math.sin(i*.7)*11+(i%5)*4),blocked:Math.round(5+Math.cos(i*.53)*4+(i%4)*2)}));