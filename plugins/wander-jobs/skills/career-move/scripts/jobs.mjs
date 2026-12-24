#!/usr/bin/env node
// Made by "npm run agent" from src/agent/, src/cv/ and src/data/ in https://github.com/sahilxkhadka/wander-jobs.
// Don't change it here. The code is MIT licensed, the figures have their own sources: see the end of every answer.
// src/cv/know.ts
var A = (id, name, size, words, start) => ({
	id,
	name,
	size,
	words: words.split("|"),
	start
});
var ABILITIES = [
	A("code", "Programming", 3, "java|c++|c#|golang|go lang|!rust|kotlin|!swift|!scala|!ruby|ruby on rails|php|python|javascript|typescript|perl|haskell|programming languages|~programming|object oriented|object-oriented|oop|oops|data structures|~algorithms|software development|software engineer*|software developer|~coding|.net|j2ee|hibernate|~visual studio|~leetcode", "Pick one small thing that annoys you and write a program that fixes it. Finish it, even if it’s ugly."),
	A("python", "Python", 2, "python|pandas|numpy|django|~flask|fastapi|~jupyter|~pytest|pyspark", "Take a spreadsheet you know well and rebuild one of its reports in Python."),
	A("web", "Web pages", 2, "html*|css|css3|sass|scss|bootstrap|tailwind*|jquery|wordpress|webflow|~shopify|!wix|javascript|responsive web*|landing page*|web design*|web develop*|~website*|web page*|dreamweaver|magento|drupal", "Copy the front page of a site you like, by hand, until yours looks the same on a phone."),
	A("react", "Web apps", 2, "react|react.js|reactjs|react js|angular*|vue|vue.js|vuejs|next.js|nextjs|nuxt*|svelte|sveltekit|redux|~typescript|front end|frontend|front-end|single page app*|~ajax", "Build a tiny to-do list, then make it survive a page reload."),
	A("api", "The back end", 2, "node.js|nodejs|node js|express.js|expressjs|django|flask|fastapi|!spring|spring boot|spring mvc|laravel|codeigniter|ruby on rails|asp.net|.net core|rest api*|restful|graphql|grpc|microservice*|micro services|back end|backend|back-end|api development|~apis|server side|server-side|~web service*|web api|j2ee|servlet*", "Write a small service that saves something to a database and gives it back."),
	A("mobile", "Phone apps", 3, "android|!ios|swiftui|kotlin|flutter|react native|xamarin|jetpack compose|mobile app*|app store|play store", "Put one screen on your own phone. Then make a button do something."),
	A("git", "Git", 1, "git|github|gitlab|bitbucket|version control|code review*|pull request*|svn|subversion", "Put one of your projects on GitHub and change it through a pull request to yourself."),
	A("test", "Testing software", 1, "qa|~quality assurance|test case*|test plan*|test script*|test scenario*|manual test*|regression test*|functional test*|uat|user acceptance*|bug report*|bug tracking|~defect*|software test*|test engineer|~testing|istqb|testrail|bugzilla|~unit test*", "Take an app you use daily, try to break it, and write up the best bug you find."),
	A("autotest", "Automated tests", 2, "selenium|cypress|playwright|junit|pytest|jest|testng|appium|cucumber|robot framework|test automation|automated test*|automation test*|automation framework*|sdet|postman|jmeter|loadrunner|load testing|unit test*|integration test*|tdd", "Write one test that opens a web page, clicks a button and checks what happens."),
	A("arch", "System design", 3, "system design|software architect*|solution architect*|solutions architect*|distributed system*|event driven|event-driven|design pattern*|microservice*|~scalab*|high availability|domain driven|low latency|technical lead|tech lead|!architecture|system architecture|software architecture|mvc", "Draw how an app you use might work on one page. Then ask what breaks if a million people arrive."),
	A("integrate", "Connecting systems", 2, "systems integration|system integration|data integration|api integration*|~integration*|~integrated|webhook*|middleware|mulesoft|boomi|zapier|n8n|make.com|!soap|third party api*|third-party api*|kafka|rabbitmq|message queue*|~web service*", "Make two apps you use talk to each other, so something happens in one when the other changes."),
	A("sql", "SQL", 1, "sql|mysql|postgres*|sql server|mssql|t-sql|tsql|pl/sql|plsql|sqlite|mariadb|bigquery|!queries|stored procedure*|sql queries", "Load your bank statement into a free SQLite file and answer five questions about it."),
	A("excel", "Spreadsheets", 1, "excel(?! at )(?! in )|google sheets|vlookup|xlookup|pivot table*|spreadsheet*|power query|vba", "Rebuild a messy sheet with one pivot table."),
	A("viz", "Charts and dashboards", 1, "tableau|power bi|powerbi|looker|qlik*|data studio|dashboard*|data visuali*|superset|metabase|matplotlib|seaborn|d3.js|kpi report*|ssrs|cognos|crystal report*|business objects|~reporting|~reports|~charts", "Turn one number you check often into a chart a friend understands in five seconds."),
	A("stats", "Statistics", 3, "statistic*|hypothesis test*|a/b test*|ab testing|spss|!sas|stata|rstudio|regression analysis|regression model*|bayesian|probability|~forecast*|time series|econometric*|experimental design|statistical model*|biostatistic*|r programming|ggplot2|quantitative analysis|quantitative research|~data analysis", "Flip a question you care about into a test: what would you expect to see if you were wrong?"),
	A("ml", "Training AI models", 3, "machine learning|deep learning|scikit*|sklearn|xgboost|lightgbm|tensorflow|pytorch|keras|neural network*|!nlp|natural language processing|computer vision|predictive model*|predictive analytics|kaggle|hugging face|huggingface|recommendation system*|recommendation engine*|recommender*|classification model*|reinforcement learning|random forest|~data science|~data scientist|~artificial intelligence", "Enter a beginner Kaggle contest. Come last if you must, then read what the winners did."),
	A("llm", "Building with AI models", 2, "llm|llms|large language model*|openai|gpt-*|langchain|llamaindex|langgraph|retrieval augmented|retrieval-augmented|!rag|~prompt engineer*|vector database*|vector store*|pinecone|~embeddings|!fine-tun*|!fine tun*|ai agent*|chatbot*|chat bot*|~generative ai|~genai", "Make a small helper that answers questions from ten of your own documents."),
	A("mlops", "Keeping AI running", 2, "mlops|ml ops|mlflow|kubeflow|sagemaker|vertex ai|azure ml|model deployment|deployed model*|model serving|model monitoring|feature store|!drift", "Put a tiny model behind a web address and log every answer it gives."),
	A("pipe", "Data pipelines", 2, "etl|!elt|airflow|dbt|kafka|data pipeline*|data ingestion|informatica|talend|ssis|nifi|fivetran|aws glue|data factory|dagster|prefect|data engineer*|data migration|kinesis|debezium|sqoop|flume|datastage|~pipelines", "Write a script that fetches something every morning, cleans it and saves it."),
	A("spark", "Huge data sets", 2, "spark streaming|apache spark|!spark|pyspark|hadoop|!hive|databricks|flink|!presto|trino|hdfs|big data|delta lake|!iceberg|mapreduce|map reduce|hbase|cassandra|terabyte*|petabyte*|cloudera|hortonworks|impala|sqoop", "Take a public file too big for a spreadsheet and count something in it."),
	A("model", "Organising data", 2, "data warehous*|dimensional model*|star schema|snowflake|redshift|~synapse|data model*|data vault|data mart*|data lake*|lakehouse|olap|erwin|kimball|bigquery|schema design|database design|fact table*", "Sketch the tables for a shop: customers, orders, products. Then try to answer ten questions with them."),
	A("dba", "Looking after databases", 2, "database admin*|dba|dbas|oracle dba|backup and recovery|backup & recovery|~database backup*|!backups|!replication|performance tuning|query optimi*|query tuning|!indexing|~oracle|~mongodb|~redis|~cassandra|always on|database migration|database maintenance|rman|dataguard|data guard|log shipping|~database management|~postgres*|~mysql|~sql server", "Break a test database on purpose, then bring it back from a backup."),
	A("dq", "Clean data", 1, "data quality|data governance|data clean*|data cleansing|data entry|master data|data catalog*|collibra|alation|data validation|data steward*|~metadata|data integrity|data accuracy|data lineage|~record keeping|~data preparation|~data wrangling", "Find one list at work with duplicates in it, fix it and write down the rule that stops it happening again."),
	A("maths", "Maths", 3, "mathematics|maths|math|linear algebra|calculus|~physics|operations research|optimi*ation model*|actuar*|~quantitative|numerical method*|applied math*|differential equations|stochastic|~matlab|econometric*|~statistics", "Relearn one topic from school by explaining it to someone else."),
	A("sci", "Careful research", 2, "phd|ph.d|doctoral|publication*|~published in|peer review*|peer-review*|laboratory|lab technician|literature review|~thesis|~dissertation|research assistant|research scientist|research paper*|~researcher|clinical trial*|!experiment*", "Pick a claim you hear a lot and find the best evidence for and against it."),
	A("linux", "Linux", 2, "linux|unix|ubuntu|red hat|redhat|rhel|centos|debian|bash|shell script*|~shell", "Install Linux on an old laptop and use nothing else for a week."),
	A("office", "Office systems", 1, "windows server*|active directory|office 365|microsoft 365|o365|exchange server|group policy|sccm|intune|vmware|hyper-v|virtuali*ation|citrix|azure ad|!entra|~sharepoint|user accounts|desktop support|~microsoft windows", "Set up a small pretend office at home with two computers and one shared account."),
	A("net", "Networks", 2, "tcp/ip|cisco|ccna|ccnp|~router*|network switch*|!switches|!routing|vpn*|dns|dhcp|lan|!wan|firewall*|juniper|wireshark|bgp|ospf|eigrp|mpls|vlan*|network engineer*|network admin*|network security|network infrastructure|networking protocols|computer network*|~networking|load balanc*|fortinet|fortigate|palo alto|~wi-fi|subnet*", "Map everything on your home network and explain what each thing talks to."),
	A("cloud", "Cloud platforms", 2, "aws|amazon web services|azure|gcp|google cloud|ec2|!s3|!lambda|cloudformation|cloud computing|cloud infrastructure|cloud migration|cloud engineer*|cloud architect*|serverless|digitalocean|~heroku|openstack|~cloud", "Put a small site online with a cloud free tier, then delete it all and do it again faster."),
	A("iac", "Servers as code", 2, "terraform|ansible|!puppet|!chef|pulumi|cloudformation|infrastructure as code|iac|!bicep|!packer|vagrant", "Write a file that creates one server. Destroy it and bring it back with one command."),
	A("ctr", "Containers", 2, "docker*|kubernetes|k8s|!helm|openshift|!ecs|eks|aks|gke|podman|~containerized|~containerised|containeri*ation", "Put one of your programs in a container and run it on a friend’s machine."),
	A("cicd", "Automatic releases", 1, "ci/cd|ci cd|cicd|jenkins|github actions|gitlab ci|circleci|!travis|teamcity|azure devops|continuous integration|continuous delivery|continuous deployment|release management|argocd|argo cd|devops|build pipeline*|deployment pipeline*|~maven|bamboo|~build and deployment", "Make a project test itself every time you save a change to GitHub."),
	A("watch", "Watching live systems", 1, "prometheus|grafana|datadog|new relic|nagios|zabbix|kibana|!elk|elastic stack|~splunk|cloudwatch|~monitoring|observability|!on-call|!on call|uptime|site reliability|sre|~alerting|pagerduty|!slo|~sla|~slas", "Put an alarm on something you run, then break it and see how long the alarm takes."),
	A("script", "Automating boring work", 1, "automation|automate*|automating|!scripting|powershell|bash|shell script*|cron|macros|vba|zapier|n8n|power automate|!scripts", "Find the job you repeat every week and get it down to one click."),
	A("rpa", "Office robots", 1, "uipath|automation anywhere|blue prism|blueprism|power automate|rpa|robotic process|workflow automation|process automation|bpmn|!bpm|~low-code|~low code|~no-code", "Teach a free office automation tool to handle one kind of email for you."),
	A("fix", "Fixing computer problems", 1, "help desk|helpdesk|service desk|technical support|tech support|it support|desktop support|~troubleshoot*|~ticketing|~zendesk|~servicenow|hardware repair|software installation|!printers|comptia a+|remote support|computer repair|computer hardware|~freshdesk|~hardware and software", "Become the person your family calls, and write down every fix you find."),
	A("itsm", "Running IT services", 1, "itil|itsm|service level*|sla|slas|~incident management|problem management|change advisory|~asset management|servicenow|it operations|it service*|service delivery", "Write a one-page guide for what to do when the most common thing breaks."),
	A("secure", "Security basics", 2, "security+|owasp|~encryption|~authentication|iam|access control*|~mfa|secure coding|application security|vulnerabilit*|cyber security|cybersecurity|information security|network security|infosec|security engineer*|security analyst|!hardening|!patching|zero trust|cissp|ceh|firewall*", "Check your own accounts the way a thief would. Fix the first three things you find."),
	A("detect", "Spotting attacks", 2, "siem|soc analyst|!security operations|splunk|threat detection|threat intelligence|intrusion|ids/ips|~incident response|malware|!forensic*|threat hunting|crowdstrike|!sentinel|phishing|edr|qradar|arcsight|security monitoring|security incident*|cyber attack*", "Read the logs of one device for a week until you can say what normal looks like."),
	A("pentest", "Breaking in on purpose", 3, "penetration test*|pentest*|burp suite|metasploit|kali|ethical hack*|ceh|oscp|vulnerability assessment*|nessus|nmap|capture the flag|ctf|red team*|bug bounty", "Solve ten puzzles on a legal practice site for hackers."),
	A("risk", "Risk and rules", 2, "risk assessment*|risk management|compliance|iso 27001|iso27001|soc 2|gdpr|hipaa|pci dss|pci-dss|nist|~audit*|~governance|cissp|cism|cisa|regulatory|internal control*|!legal|!policies|data protection|~privacy|~statutory", "Write the rules your team should follow for using AI, on one page, in plain words."),
	A("embed", "Programming small devices", 3, "!embedded|embedded system*|embedded c|firmware|arduino|raspberry pi|esp32|stm32|microcontroller*|rtos|freertos|device driver*|arm cortex|verilog|vhdl|fpga|8051", "Make a light turn on when a room gets dark."),
	A("elec", "Electronics", 3, "circuit*|pcb|altium|kicad|!sensors|solder*|oscilloscope|electronics|electronic engineer*|electrical engineer*|i2c|uart|!analog|eagle cad|proteus|multimeter|~wiring|electrician|~electrical|transformer*", "Take apart something broken and find out why it broke."),
	A("iot", "Connecting devices", 2, "iot|internet of things|mqtt|zigbee|lorawan|~bluetooth|smart home|smart device*|~scada|!telemetry|aws iot|modbus|connected devices|smart meter*", "Send the temperature of one room to a chart you can open anywhere."),
	A("robo", "Robot software", 3, "!ros|ros2|robotic arm*|robotics|~robot*|gazebo|!slam|path planning|motion planning|kuka|fanuc|~drone*|uav|autonomous vehicle*|autonomous robot*|!manipulator*", "Teach a simulated robot to drive around a box without touching it."),
	A("ctrl", "Making machines move", 3, "control system*|!pid|~matlab|simulink|solidworks|autocad|~cad|creo|mechanical design|mechanical engineer*|kinematics|mechatronic*|!plc|plc programming|plc and scada|plcs|actuator*|hydraulic*|cnc|manufacturing engineer*|catia|ansys|machine design", "Balance something that wants to fall over, first in a simulator."),
	A("vision", "Teaching computers to see", 2, "opencv|computer vision|image processing|object detection|yolo|lidar|image recognition|image classification|point cloud*|image segmentation|face recognition|ocr", "Get your webcam to count the people in a room."),
	A("research", "Finding out what people need", 1, "user research|ux research|usability test*|user interview*|customer interview*|personas|customer journey|journey map*|user testing|focus group*|market research|customer research|contextual inquiry|!surveys", "Watch three people use something you made. Say nothing, and take notes."),
	A("ui", "Designing screens", 2, "figma|sketch app|adobe xd|wirefram*|~prototyp*|ui design*|ux design*|ui/ux|ux/ui|ui ux|mockup*|mock-up*|design system*|interaction design|~user interface*|user experience|invision|information architecture", "Redesign one screen you hate and test it on two people."),
	A("visual", "Graphic design", 2, "photoshop|~illustrator|adobe illustrator|indesign|typography|branding|brand identity|!logo*|graphic design*|~illustration*|canva|print design|packaging design|~layout design|visual design*|creative suite|!poster*|coreldraw|corel draw", "Make a poster for a friend’s event with one font and two colours."),
	A("motion", "Video and animation", 2, "after effects|premiere pro|adobe premiere|motion graphics|motion design|!blender|3d model*|video edit*|cinema 4d|animation*|!maya|davinci|final cut|~videograph*", "Bring one of your drawings to life for five seconds."),
	A("access", "Designing for everyone", 1, "~accessibility|web accessibility|wcag|!aria|screen reader*|inclusive design|a11y|section 508", "Use your favourite site for ten minutes with only the keyboard."),
	A("product", "Deciding what to build", 2, "product manage*|product owner|roadmap*|~backlog|product strategy|!mvp|okr*|user stories|product launch*|~product development|feature prioriti*|~prioriti*ation|go-to-market|~go to market", "Write one page on the next thing your favourite app should build, and what it should drop."),
	A("metrics", "Measuring what works", 1, "google analytics|mixpanel|amplitude|conversion rate*|!conversion|~funnel*|a/b test*|!retention|seo|!sem|google ads|web analytics|product analytics|hotjar|~kpi|~kpis|engagement rate|growth marketing|digital marketing", "Put a counter on something you made and change one thing to move the number."),
	A("write", "Writing clearly", 1, "~documentation|technical writ*|copywrit*|~blog*|content writ*|content strategy|!editing|!editor|journalis*|~proposal*|wrote articles|grant writ*|knowledge base|user guide*|user manual*|newsletter*|report writing|~articles|~drafting", "Explain what you do in one page that your grandmother would enjoy."),
	A("agile", "Working in sprints", 1, "agile|scrum*|kanban|jira|!sprint*|~stand-up*|~standup*|retrospective*|scrum master|!csm|~confluence|safe agile", "Run your own week as a sprint: pick five things, finish them, look back on Friday."),
	A("plan", "Keeping projects on track", 2, "project manage*|pmp|prince2|~timeline*|~milestone*|gantt|ms project|microsoft project|project plan*|~deliverable*|programme manage*|program manage*|project coordinat*|project lead*|~project execution|on time and within budget|on budget|event plann*|event manage*|~scheduling|asana|trello|monday.com|~logistics|pmo|~planning", "Take a plan that’s running late and write down the one thing everything else waits for."),
	A("lead", "Leading people", 3, "~recruitment|~employee relations|~performance management|team lead*|led a team|~led|led team*|managed a team|managing a team|~supervis*|direct report*|head of|~leadership|people management|line manage*|~mentor*|!hired|~recruited|~coaching|director|staff of|engineering manager|vp of|vice president|team of|~team management|team handling", "Help one newer person get good at something you know. Meet weekly."),
	A("stake", "Working with the business side", 2, "stakeholder*|requirements gathering|requirement gathering|gathered requirements|business requirement*|business analy*|~executives|cross-functional|cross functional|client meeting*|client-facing|c-level|business partner*|~presented to|account manage*|client relation*|~client*|~consultant|~consulting", "Ask someone in sales or finance what slows them down, and write it back to them in their words."),
	A("change", "Changing how people work", 2, "change management|digital transformation|~digiti*ation|~digitali*ation|process improvement*|!lean|six sigma|continuous improvement|~business process*|process redesign|process optimi*|organisational change|organizational change|~rollout|~rolled out|operational excellence|kaizen", "Pick a form everyone hates and get it replaced."),
	A("teach", "Explaining things", 1, "teaching|teacher*|taught|tutor*|lecturer|instructor|~trainer|!trained|training sessions|~training|curriculum|lesson plan*|classroom|~onboarding|~workshops|!professor|educator|~mentor*|~students", "Give a ten-minute talk about something you learned this month."),
	A("serve", "Helping customers", 1, "customer service*|customer support|customer care|call center|call centre|client service*|customer satisfaction|~complaints|front desk|receptionist|hospitality|~retail|cashier|~sales*|customer success|waiter|waitress|barista|~patients|patient care|customer relationship*|~customers", "Spend a day answering real questions from people who use what you make."),
	A("money", "How money works", 2, "accounting|accountant*|bookkeep*|financial analy*|financial report*|financial model*|~finance|~budgeting|~budget*|invoic*|reconciliation*|quickbooks|xero|tally|balance sheet*|payroll|cpa|acca|chartered accountant|~audit*|~tax|taxation|general ledger|~investment*|cfa|valuation|~economics", "Read one company’s yearly accounts until you can say how it makes money."),
	A("pay", "Payments", 2, "payment gateway*|payment system*|payment processing|~payment*|~stripe|~paypal|open banking|core banking|kyc|aml|fintech|!ledger|~lending|credit risk|~loan*|~banking|~bank|~banks|trading system*|trading platform*|algorithmic trading|fraud detection|digital wallet*|mobile banking|insurtech|esewa|khalti|mobile money", "Take a fake payment in a test account and follow the money through every step."),
	A("chain", "Blockchains", 3, "blockchain*|ethereum|solidity|smart contract*|web3*|hyperledger|defi|nft*|bitcoin|solana|hardhat|!truffle|cryptocurrenc*|token*omics|!polygon", "Write a contract that holds play money and gives it back only to the right person."),
	A("vendor", "Working with suppliers", 1, "vendor*|procurement|contract negotiation*|~negotiat*|rfp*|supplier*|~purchasing|~sourcing|~tender*|outsourc*", "Compare three suppliers for something small and defend your choice on one page."),
	A("strat", "Seeing the big picture", 3, "business strategy|digital strategy|corporate strategy|it strategy|technology strategy|strategic plan*|~strategic|business case*|operating model|management consult*|p&l|return on investment|~roi|!cio|!cto|!ceo|founder|co-founder|cofounder|entrepreneur*|~mba|chief * officer", "Write the one-page plan you’d give your boss’s boss."),
	A("erp", "Business software", 1, "sap|salesforce|oracle erp|dynamics 365|odoo|hubspot|crm|erp|workday|netsuite|zoho|~servicenow|abap", "Get a free trial of the system your target employers use and click through a whole sale."),
	A("aiuse", "Using AI every day", 1, "chatgpt|copilot|!claude|!gemini|midjourney|stable diffusion|dall-e|generative ai|genai|ai tools|!cursor|prompt engineer*|prompting|ai-assisted|~firefly|llm|llms|gpt-*", "Do one real task with AI and one without. Compare the time and the mistakes."),
	A("aicheck", "Checking AI’s work", 1, "ai governance|responsible ai|model evaluation|evaluated model*|~red team*|ai ethics|ai safety|!bias|explainab*|model validation|human in the loop|data label*|data annotat*|~annotat*", "Ask an AI ten things you know the answer to and keep score.")
];
var R = (s) => s.split(" ").map((x) => {
	const [id, w] = x.split(":");
	return [id, +w];
});
var MADE_OF = {
	ai: R("ml:3 llm:3 python:3 stats:2 maths:2 mlops:2 pipe:1 sql:1 git:1 cloud:1 aicheck:1"),
	dw: R("model:3 sql:3 pipe:3 dq:2 cloud:2 dba:1 viz:1 python:1 stake:1"),
	math: R("stats:3 maths:3 sci:2 python:2 viz:1 sql:1 excel:1 write:1 ml:1"),
	big: R("spark:3 pipe:3 code:2 python:2 sql:2 cloud:2 model:1 linux:1 ctr:1"),
	da: R("stats:3 sql:3 python:3 viz:2 ml:2 stake:1 dq:1 excel:1 metrics:1"),
	de: R("pipe:3 sql:3 python:3 model:2 cloud:2 spark:2 git:1 ctr:1 cicd:1 dq:1"),
	bi: R("viz:3 sql:3 excel:2 stake:2 dq:1 model:1 metrics:1 stats:1 write:1"),
	sec: R("risk:3 secure:3 lead:3 stake:2 detect:2 aicheck:1 write:1 vendor:1 net:1 strat:1"),
	auto: R("script:3 rpa:3 integrate:3 python:2 llm:2 api:1 change:1 stake:1 git:1 test:1"),
	iot: R("iot:3 embed:3 elec:2 net:2 code:2 cloud:2 secure:1 python:1 linux:1"),
	info: R("secure:3 detect:3 net:3 linux:2 pentest:2 risk:2 script:1 watch:1 cloud:1 write:1"),
	rob: R("robo:3 ctrl:3 code:3 embed:2 vision:2 elec:2 maths:2 python:1 ml:1 linux:1"),
	net: R("net:3 dba:3 cloud:3 linux:2 secure:2 watch:2 sql:1 script:1 office:1 iac:1"),
	ops: R("cloud:3 ctr:3 cicd:3 linux:3 iac:2 watch:2 script:2 git:1 net:1 secure:1"),
	sys: R("linux:3 office:2 net:3 script:2 watch:2 cloud:2 secure:1 itsm:1 fix:1 iac:1"),
	ict: R("fix:3 office:3 net:2 serve:2 itsm:1 secure:1 teach:1 write:1"),
	dba: R("dba:3 sql:3 linux:1 watch:1 script:1 secure:1 cloud:1 model:1 dq:1"),
	fs: R("react:3 api:3 web:3 sql:2 git:2 autotest:1 cloud:1 cicd:1 ui:1"),
	dt: R("change:3 strat:3 stake:3 plan:2 lead:2 erp:1 aiuse:1 viz:1 vendor:1"),
	fin: R("api:3 pay:3 code:3 money:2 sql:2 secure:2 risk:1 git:1 autotest:1 cloud:1"),
	bc: R("chain:3 code:3 secure:2 arch:2 autotest:1 api:1 react:1 git:1 pay:1"),
	pm: R("plan:3 stake:3 agile:2 lead:2 write:1 money:1 vendor:1 change:1 aiuse:1"),
	prod: R("product:3 stake:3 research:2 metrics:2 agile:2 strat:1 write:1 sql:1 ui:1"),
	swe: R("code:3 api:2 git:2 autotest:2 arch:2 sql:1 cicd:1 cloud:1 agile:1"),
	ux: R("ui:3 research:3 visual:2 access:1 metrics:1 stake:1 web:1 product:1"),
	gd: R("visual:3 motion:2 ui:1 aiuse:1 write:1 web:1 serve:1"),
	qa: R("test:3 autotest:3 code:1 api:1 sql:1 git:1 cicd:1 agile:1 aicheck:1"),
	web: R("web:3 react:2 git:1 api:1 ui:1 access:1 metrics:1 visual:1")
};
var FAMILIES = [
	"code python web react api mobile git test autotest arch integrate script cicd",
	"sql excel viz stats ml llm mlops pipe spark model dba dq maths sci python metrics",
	"linux office net cloud iac ctr cicd watch script fix itsm secure",
	"secure detect pentest risk net aicheck",
	"embed elec iot robo ctrl vision code maths",
	"research ui visual motion access product metrics write",
	"agile plan lead stake change teach serve money pay vendor strat erp risk product write",
	"llm ml aiuse aicheck mlops rpa integrate script chain api"
].map((l) => l.split(" "));
var SHOWN = new Set("test script teach lead serve plan money viz stats research ui visual write risk secure detect fix net elec dq product stake vendor strat change aiuse sci maths robo ctrl metrics motion agile office".split(" "));
var TITLES = {
	ai: "ai engineer|ai specialist|ai developer|ai researcher|ai/ml engineer|ml engineer|machine learning engineer|machine learning scientist|machine learning researcher|machine learning intern|deep learning engineer|nlp engineer|computer vision engineer|applied scientist|prompt engineer|llm engineer|mlops engineer|ai architect",
	dw: "data warehouse engineer|data warehouse developer|data warehouse specialist|data warehouse architect|data warehousing specialist|etl developer|dwh developer|data architect|data modeler|data modeller",
	math: "statistician|biostatistician|mathematician|actuary|actuarial analyst|quantitative analyst|quantitative researcher|quant analyst|quant researcher|econometrician|operations research analyst",
	big: "big data engineer|big data developer|big data specialist|big data architect|hadoop developer|hadoop engineer|spark developer|spark engineer|data platform engineer",
	da: "data scientist|data analyst|data science intern|analytics consultant|decision scientist|research analyst|product analyst|marketing analyst|insights analyst|business data analyst",
	de: "data engineer|analytics engineer|data pipeline engineer|data infrastructure engineer|data integration engineer|dataops engineer",
	bi: "bi analyst|bi developer|bi consultant|bi engineer|business intelligence analyst|business intelligence developer|business intelligence engineer|power bi developer|tableau developer|reporting analyst|mis analyst|mis executive|mis officer",
	sec: "security manager|ciso|chief information security officer|head of security|head of information security|information security manager|security director|director of security|grc manager|security governance manager|it security manager|cyber security manager|cybersecurity manager|security program manager",
	auto: "automation engineer|automation specialist|automation developer|process automation specialist|process automation engineer|rpa developer|rpa engineer|rpa consultant|workflow automation specialist|integration engineer|integration specialist",
	iot: "iot engineer|iot developer|iot specialist|iot architect|embedded engineer|embedded software engineer|embedded systems engineer|firmware engineer|embedded developer|electronics engineer|hardware engineer",
	info: "security analyst|information security analyst|cyber security analyst|cybersecurity analyst|soc analyst|security engineer|cybersecurity engineer|cyber security engineer|penetration tester|pentester|ethical hacker|incident responder|threat analyst|security consultant|application security engineer|security specialist",
	rob: "robotics engineer|robotics software engineer|robotics developer|robotics technician|mechatronics engineer|controls engineer|control systems engineer|drone engineer|autonomous systems engineer",
	net: "network engineer|network administrator|network architect|cloud engineer|cloud architect|cloud administrator|infrastructure engineer|database and network engineer|network specialist|solutions architect",
	ops: "devops engineer|devops specialist|site reliability engineer|sre|platform engineer|release engineer|build engineer|devsecops engineer|devops intern|devops lead",
	sys: "systems engineer|system engineer|systems administrator|system administrator|sysadmin|linux administrator|linux engineer|windows administrator|it administrator|server administrator",
	ict: "it support|it support specialist|it support technician|it support engineer|help desk technician|helpdesk technician|help desk analyst|service desk analyst|desktop support engineer|desktop support technician|technical support engineer|technical support specialist|technical support representative|it technician|computer technician|it officer|support engineer|it assistant|computer operator",
	dba: "database administrator|dba|oracle dba|sql dba|database engineer|database specialist|database developer|sql developer",
	fs: "full stack developer|full stack engineer|full-stack developer|full-stack engineer|fullstack developer|fullstack engineer|full stack web developer|mern stack developer|mean stack developer",
	dt: "digital transformation manager|digital transformation lead|digital transformation consultant|head of digital|transformation manager|transformation lead|chief digital officer|chief information officer|chief technology officer|cio|cto|it director|it manager|change manager|digital consultant|technology consultant|innovation manager",
	fin: "fintech engineer|fintech developer|payments engineer|payment engineer|quant developer|quantitative developer|trading systems developer|core banking developer|banking software engineer",
	bc: "blockchain developer|blockchain engineer|smart contract developer|smart contract engineer|solidity developer|web3 developer|web3 engineer|crypto developer",
	pm: "project manager|it project manager|technical project manager|program manager|programme manager|scrum master|delivery manager|project coordinator|agile coach|engineering manager|project lead|project officer|technical program manager",
	prod: "product manager|product owner|associate product manager|senior product manager|head of product|chief product officer|group product manager|technical product manager",
	swe: "dot net developer|software engineer|software developer|backend developer|backend engineer|back end developer|back end engineer|back-end developer|back-end engineer|java developer|python developer|.net developer|c++ developer|c# developer|php developer|laravel developer|golang developer|go developer|ruby developer|node.js developer|node developer|mobile developer|mobile app developer|android developer|ios developer|flutter developer|react native developer|game developer|unity developer|programmer|application developer|applications developer|software architect|software intern|software engineering intern|sde|tech lead|technical lead|software trainee",
	ux: "ux designer|ui designer|ui/ux designer|ux/ui designer|ui ux designer|product designer|interaction designer|ux researcher|user researcher|user experience designer|user interface designer|experience designer|service designer|ux writer",
	gd: "graphic designer|graphics designer|visual designer|brand designer|illustrator|motion designer|motion graphics designer|art director|creative designer|multimedia designer|video editor|creative director|animator",
	qa: "tester|junior tester|senior tester|qa engineer|qa analyst|qa tester|quality assurance engineer|quality assurance analyst|software tester|test engineer|test analyst|test automation engineer|automation tester|sdet|qa lead|qa intern|manual tester|software test engineer|quality engineer",
	web: "web developer|web designer|front end developer|front-end developer|frontend developer|front end engineer|front-end engineer|frontend engineer|wordpress developer|react developer|angular developer|vue developer|javascript developer|webmaster|web programmer|shopify developer"
};
var X = "(?:[\\w.#+/&-]+ )";
var LOOSE = [
	[`${X}{0,2}(?:front|ui)[ -]?end (?:lead|developer|engineer|architect)`, "web"],
	[`${X}{0,2}(?:machine learning|deep learning|ai|ml|nlp) (?:engineer|developer|lead|scientist|consultant|researcher)`, "ai"],
	[`data science (?:consultant|lead|manager|engineer|trainee|associate)|${X}{0,2}data (?:analyst|scientist)`, "da"],
	[`${X}{0,2}(?:etl|warehouse|warehousing) ${X}{0,1}(?:developer|engineer|lead|consultant)`, "dw"],
	[`${X}{0,2}security (?:engineer|analyst|specialist|consultant|officer|administrator)`, "info"],
	[`${X}{0,2}(?:testing|test|qa|quality assurance) ${X}{0,1}(?:engineer|lead|analyst|specialist|manager)`, "qa"],
	[`network ${X}{0,2}(?:engineer|administrator|specialist)`, "net"],
	[`${X}{0,2}(?:devops|reliability|platform) (?:engineer|lead|architect|consultant|manager)`, "ops"],
	[`${X}{0,1}(?:ux|ui|product) ${X}{0,1}(?:designer|researcher|lead)`, "ux"],
	[`${X}{0,2}(?:rpa|automation) ${X}{0,1}(?:developer|engineer|consultant|analyst|architect)`, "auto"],
	[`sap ${X}{0,3}consultant`, "swe"],
	[`${X}{0,3}(?:developer|programmer)`, "swe"],
	[`(?:project|programme|program|delivery) ${X}{0,1}(?:manager|lead|coordinator)`, "pm"]
];
var OTHER$1 = "advocate|site engineer|associate advocate|teacher|english teacher|maths teacher|math teacher|science teacher|lecturer|professor|tutor|principal|teaching assistant|nurse|registered nurse|staff nurse|doctor|physician|pharmacist|dentist|physiotherapist|paramedic|lab technician|accountant|senior accountant|junior accountant|auditor|bookkeeper|finance manager|financial analyst|finance officer|banker|bank teller|loan officer|credit analyst|investment analyst|tax consultant|economist|lawyer|legal assistant|paralegal|sales manager|sales executive|sales representative|sales associate|account manager|business development manager|business development executive|business analyst|management consultant|marketing manager|digital marketing manager|digital marketer|digital marketing specialist|marketing executive|marketing specialist|seo specialist|social media manager|content writer|copywriter|journalist|reporter|editor|technical writer|translator|photographer|videographer|hr manager|hr officer|human resources manager|recruiter|talent acquisition specialist|office manager|administrative assistant|executive assistant|secretary|receptionist|customer service representative|customer support representative|customer support executive|customer success manager|call center agent|call centre agent|operations manager|operations analyst|supply chain manager|supply chain analyst|logistics coordinator|logistics manager|warehouse manager|warehouse worker|store manager|retail manager|restaurant manager|hotel manager|chef|cook|waiter|waitress|barista|cashier|driver|electrician|plumber|mechanic|technician|civil engineer|structural engineer|mechanical engineer|electrical engineer|chemical engineer|industrial engineer|production engineer|manufacturing engineer|architect|interior designer|surveyor|quantity surveyor|research assistant|research scientist|researcher|scientist|biologist|chemist|physicist|social worker|psychologist|counselor|police officer|soldier|army officer|pilot|flight attendant|farmer|musician|artist|entrepreneur|founder|co-founder|ceo|intern|volunteer|freelancer";
var places_default = {
	Countries: [
		[
			"Argentina",
			119,
			15,
			46,
			58,
			23,
			[
				[
					"Data analysts and scientists",
					24,
					25
				],
				[
					"AI and machine learning",
					23,
					38
				],
				[
					"Product managers",
					6,
					11
				]
			]
		],
		[
			"Australia",
			121,
			20,
			39,
			54,
			19,
			[[
				"Data analysts and scientists",
				21,
				25
			], [
				"AI and machine learning",
				19,
				38
			]]
		],
		[
			"Austria",
			123,
			24,
			37,
			83,
			19,
			[[
				"AI and machine learning",
				19,
				38
			]]
		],
		[
			"Bahrain",
			125,
			32,
			39,
			53,
			null,
			[
				[
					"Data analysts and scientists",
					32,
					25
				],
				[
					"Digital transformation",
					27,
					25
				],
				[
					"Project managers",
					24,
					14
				]
			]
		],
		[
			"Belgium",
			127,
			10,
			34,
			63,
			27,
			[[
				"AI and machine learning",
				27,
				38
			]]
		],
		[
			"Brazil",
			129,
			22,
			40,
			55,
			48,
			[[
				"AI and machine learning",
				48,
				38
			], [
				"Data analysts and scientists",
				32,
				25
			]]
		],
		[
			"Canada",
			131,
			18,
			35,
			51,
			32,
			[[
				"AI and machine learning",
				32,
				38
			], [
				"Data analysts and scientists",
				15,
				25
			]]
		],
		[
			"China",
			133,
			24,
			41,
			44,
			36,
			[[
				"AI and machine learning",
				36,
				38
			], [
				"Data analysts and scientists",
				24,
				25
			]]
		],
		[
			"Colombia",
			135,
			21,
			45,
			48,
			41,
			[[
				"AI and machine learning",
				41,
				38
			]]
		],
		[
			"Denmark",
			137,
			19,
			40,
			58,
			19,
			[[
				"AI and machine learning",
				19,
				38
			], [
				"Business intelligence",
				12,
				19
			]]
		],
		[
			"Egypt",
			139,
			19,
			40,
			61,
			27,
			[[
				"AI and machine learning",
				27,
				38
			]]
		],
		[
			"Estonia",
			141,
			21,
			31,
			24,
			31,
			[
				[
					"AI and machine learning",
					31,
					38
				],
				[
					"Digital transformation",
					31,
					25
				],
				[
					"Business intelligence",
					9,
					19
				]
			]
		],
		[
			"Finland",
			143,
			19,
			38,
			45,
			12,
			[
				[
					"Digital transformation",
					16,
					25
				],
				[
					"AI and machine learning",
					12,
					38
				],
				[
					"Data engineers",
					0,
					23
				]
			]
		],
		[
			"France",
			145,
			20,
			40,
			59,
			22,
			[[
				"AI and machine learning",
				22,
				38
			]]
		],
		[
			"Germany",
			147,
			20,
			42,
			48,
			35,
			[[
				"AI and machine learning",
				35,
				38
			]]
		],
		[
			"Greece",
			149,
			22,
			28,
			75,
			null,
			[]
		],
		[
			"Hong Kong SAR, China",
			151,
			18,
			40,
			40,
			37,
			[[
				"AI and machine learning",
				37,
				38
			]]
		],
		[
			"India",
			153,
			28,
			39,
			45,
			60,
			[[
				"AI and machine learning",
				60,
				38
			]]
		],
		[
			"Indonesia",
			155,
			27,
			33,
			63,
			38,
			[[
				"AI and machine learning",
				38,
				38
			], [
				"Data analysts and scientists",
				13,
				25
			]]
		],
		[
			"Ireland",
			157,
			21,
			42,
			53,
			44,
			[[
				"AI and machine learning",
				44,
				38
			], [
				"Data engineers",
				9,
				23
			]]
		],
		[
			"Israel",
			159,
			23,
			44,
			44,
			null,
			[[
				"Full stack engineers",
				5,
				32
			], [
				"Software developers",
				-19,
				8
			]]
		],
		[
			"Italy",
			161,
			23,
			40,
			57,
			26,
			[[
				"AI and machine learning",
				26,
				38
			], [
				"Data analysts and scientists",
				13,
				25
			]]
		],
		[
			"Japan",
			163,
			23,
			37,
			51,
			37,
			[[
				"AI and machine learning",
				37,
				38
			], [
				"Data analysts and scientists",
				29,
				25
			]]
		],
		[
			"Kazakhstan",
			165,
			18,
			41,
			40,
			37,
			[[
				"AI and machine learning",
				37,
				38
			]]
		],
		[
			"Kenya",
			167,
			23,
			55,
			68,
			34,
			[[
				"AI and machine learning",
				34,
				38
			]]
		],
		[
			"Latvia",
			169,
			14,
			33,
			29,
			31,
			[[
				"AI and machine learning",
				31,
				38
			], [
				"Project managers",
				1,
				14
			]]
		],
		[
			"Lithuania",
			171,
			17,
			36,
			35,
			25,
			[[
				"AI and machine learning",
				25,
				38
			]]
		],
		[
			"Malaysia",
			173,
			20,
			35,
			64,
			49,
			[
				[
					"AI and machine learning",
					49,
					38
				],
				[
					"Data engineers",
					45,
					23
				],
				[
					"Data analysts and scientists",
					17,
					25
				]
			]
		],
		[
			"Mexico",
			175,
			20,
			42,
			44,
			29,
			[[
				"AI and machine learning",
				29,
				38
			], [
				"Data analysts and scientists",
				22,
				25
			]]
		],
		[
			"Morocco",
			177,
			26,
			34,
			77,
			null,
			[]
		],
		[
			"Netherlands",
			179,
			18,
			43,
			46,
			27,
			[[
				"AI and machine learning",
				27,
				38
			], [
				"Data analysts and scientists",
				24,
				25
			]]
		],
		[
			"Niger",
			181,
			38,
			37,
			81,
			26,
			[[
				"AI and machine learning",
				26,
				38
			]]
		],
		[
			"Nigeria",
			183,
			38,
			37,
			81,
			27,
			[[
				"AI and machine learning",
				27,
				38
			]]
		],
		[
			"Norway",
			185,
			21,
			34,
			68,
			10,
			[
				[
					"Digital transformation",
					17,
					25
				],
				[
					"AI and machine learning",
					10,
					38
				],
				[
					"Business intelligence",
					8,
					19
				],
				[
					"Data engineers",
					1,
					23
				]
			]
		],
		[
			"Oman",
			187,
			26,
			35,
			59,
			39,
			[[
				"AI and machine learning",
				39,
				38
			], [
				"Business intelligence",
				25,
				19
			]]
		],
		[
			"Peru",
			189,
			20,
			49,
			59,
			20,
			[[
				"AI and machine learning",
				20,
				38
			]]
		],
		[
			"Philippines",
			191,
			26,
			42,
			57,
			41,
			[
				[
					"AI and machine learning",
					41,
					38
				],
				[
					"Data analysts and scientists",
					37,
					25
				],
				[
					"Business intelligence",
					24,
					19
				]
			]
		],
		[
			"Poland",
			193,
			19,
			38,
			41,
			26,
			[[
				"AI and machine learning",
				26,
				38
			]]
		],
		[
			"Portugal",
			195,
			28,
			31,
			60,
			16,
			[[
				"AI and machine learning",
				16,
				38
			]]
		],
		[
			"Qatar",
			197,
			23,
			29,
			80,
			null,
			[]
		],
		[
			"Romania",
			199,
			20,
			38,
			53,
			27,
			[[
				"AI and machine learning",
				27,
				38
			], [
				"Business intelligence",
				26,
				19
			]]
		],
		[
			"Saudi Arabia",
			201,
			26,
			37,
			65,
			33,
			[[
				"AI and machine learning",
				33,
				38
			], [
				"Data analysts and scientists",
				9,
				25
			]]
		],
		[
			"Singapore",
			203,
			33,
			36,
			44,
			37,
			[[
				"AI and machine learning",
				37,
				38
			], [
				"Data analysts and scientists",
				27,
				25
			]]
		],
		[
			"South Africa",
			205,
			21,
			45,
			68,
			29,
			[[
				"Data engineers",
				30,
				23
			], [
				"AI and machine learning",
				29,
				38
			]]
		],
		[
			"South Korea",
			207,
			18,
			38,
			54,
			46,
			[[
				"AI and machine learning",
				46,
				38
			], [
				"Data analysts and scientists",
				18,
				25
			]]
		],
		[
			"Spain",
			209,
			18,
			42,
			45,
			38,
			[[
				"Data analysts and scientists",
				43,
				25
			], [
				"AI and machine learning",
				38,
				38
			]]
		],
		[
			"Sweden",
			211,
			19,
			40,
			49,
			14,
			[
				[
					"AI and machine learning",
					14,
					38
				],
				[
					"Data analysts and scientists",
					13,
					25
				],
				[
					"Product managers",
					12,
					11
				]
			]
		],
		[
			"Switzerland",
			213,
			16,
			39,
			42,
			19,
			[[
				"Digital transformation",
				32,
				25
			], [
				"AI and machine learning",
				19,
				38
			]]
		],
		[
			"Thailand",
			215,
			27,
			37,
			52,
			23,
			[[
				"AI and machine learning",
				23,
				38
			], [
				"Data analysts and scientists",
				13,
				25
			]]
		],
		[
			"Türkiye",
			217,
			17,
			42,
			58,
			91,
			[[
				"AI and machine learning",
				91,
				38
			]]
		],
		[
			"Ukraine",
			219,
			11,
			44,
			35,
			30,
			[[
				"AI and machine learning",
				30,
				38
			], [
				"Business intelligence",
				10,
				19
			]]
		],
		[
			"United Arab Emirates",
			221,
			24,
			41,
			59,
			42,
			[[
				"AI and machine learning",
				42,
				38
			]]
		],
		[
			"United Kingdom",
			223,
			20,
			38,
			50,
			44,
			[
				[
					"AI and machine learning",
					44,
					38
				],
				[
					"Data analysts and scientists",
					32,
					25
				],
				[
					"Business intelligence",
					14,
					19
				]
			]
		],
		[
			"United States of America",
			225,
			21,
			40,
			47,
			33,
			[[
				"AI and machine learning",
				33,
				38
			], [
				"Data analysts and scientists",
				27,
				25
			]]
		],
		[
			"Zimbabwe",
			227,
			21,
			53,
			37,
			null,
			[]
		]
	],
	Regions: [
		[
			"Central Asia",
			230,
			19,
			43,
			42,
			34,
			[[
				"AI and machine learning",
				34,
				38
			]]
		],
		[
			"Eastern Asia",
			232,
			19,
			39,
			38,
			39,
			[[
				"AI and machine learning",
				39,
				38
			], [
				"Data analysts and scientists",
				24,
				25
			]]
		],
		[
			"Europe",
			234,
			20,
			37,
			44,
			37,
			[[
				"AI and machine learning",
				37,
				38
			]]
		],
		[
			"Latin America and the Caribbean",
			236,
			19,
			45,
			47,
			44,
			[[
				"AI and machine learning",
				44,
				38
			], [
				"Data analysts and scientists",
				19,
				25
			]]
		],
		[
			"Middle East and Northern Africa",
			238,
			30,
			40,
			64,
			32,
			[[
				"AI and machine learning",
				32,
				38
			]]
		],
		[
			"Northern America",
			240,
			22,
			39,
			51,
			40,
			[[
				"AI and machine learning",
				40,
				38
			], [
				"Data analysts and scientists",
				34,
				25
			]]
		],
		[
			"South-eastern Asia",
			242,
			28,
			38,
			59,
			29,
			[[
				"AI and machine learning",
				29,
				38
			], [
				"Data analysts and scientists",
				16,
				25
			]]
		],
		[
			"Southern Asia",
			244,
			32,
			51,
			65,
			null,
			[]
		],
		[
			"Sub-Saharan Africa",
			246,
			25,
			50,
			58,
			36,
			[[
				"AI and machine learning",
				36,
				38
			]]
		]
	],
	Industries: [
		[
			"Aerospace and defense",
			249,
			28,
			39,
			64,
			45,
			[
				[
					"AI and machine learning",
					45,
					38
				],
				[
					"System engineers",
					17,
					18
				],
				[
					"Business intelligence",
					0,
					19
				]
			]
		],
		[
			"Agriculture, food and beverage",
			251,
			19,
			40,
			60,
			31,
			[[
				"AI and machine learning",
				31,
				38
			]]
		],
		[
			"Automotive",
			253,
			22,
			46,
			54,
			46,
			[[
				"AI and machine learning",
				46,
				38
			]]
		],
		[
			"Aviation",
			255,
			12,
			36,
			65,
			null,
			[]
		],
		[
			"Banking and capital markets",
			257,
			19,
			41,
			37,
			41,
			[[
				"AI and machine learning",
				41,
				38
			], [
				"Data analysts and scientists",
				26,
				25
			]]
		],
		[
			"Care, personal and social services",
			259,
			34,
			39,
			66,
			null,
			[]
		],
		[
			"Chemicals",
			261,
			18,
			37,
			44,
			25,
			[[
				"AI and machine learning",
				25,
				38
			]]
		],
		[
			"Consumer goods, retail and wholesale",
			263,
			24,
			42,
			49,
			25,
			[[
				"AI and machine learning",
				25,
				38
			]]
		],
		[
			"Education, training and employment services",
			265,
			24,
			41,
			47,
			29,
			[[
				"AI and machine learning",
				29,
				38
			]]
		],
		[
			"Electricity",
			267,
			21,
			38,
			50,
			24,
			[[
				"Data engineers",
				66,
				23
			], [
				"AI and machine learning",
				24,
				38
			]]
		],
		[
			"Electronics",
			269,
			20,
			37,
			55,
			43,
			[[
				"AI and machine learning",
				43,
				38
			], [
				"Business intelligence",
				27,
				19
			]]
		],
		[
			"Energy technology",
			271,
			19,
			42,
			49,
			31,
			[[
				"AI and machine learning",
				31,
				38
			]]
		],
		[
			"Engineering, construction and built environment",
			273,
			21,
			38,
			55,
			35,
			[[
				"AI and machine learning",
				35,
				38
			]]
		],
		[
			"Government, public sector and nonprofit organizations",
			275,
			25,
			43,
			40,
			26,
			[[
				"AI and machine learning",
				26,
				38
			]]
		],
		[
			"Healthcare",
			277,
			26,
			40,
			54,
			29,
			[[
				"AI and machine learning",
				29,
				38
			], [
				"Data analysts and scientists",
				18,
				25
			]]
		],
		[
			"Industrial solutions and manufacturing",
			279,
			23,
			38,
			48,
			32,
			[[
				"AI and machine learning",
				32,
				38
			]]
		],
		[
			"Information and technology services",
			281,
			23,
			43,
			51,
			45,
			[
				[
					"AI and machine learning",
					45,
					38
				],
				[
					"Data analysts and scientists",
					26,
					25
				],
				[
					"Data engineers",
					23,
					23
				],
				[
					"Software developers",
					0,
					8
				]
			]
		],
		[
			"Institutional and private investors",
			283,
			26,
			34,
			47,
			null,
			[]
		],
		[
			"Insurance and asset management",
			285,
			23,
			38,
			42,
			48,
			[[
				"AI and machine learning",
				48,
				38
			]]
		],
		[
			"Media, entertainment and sport",
			287,
			29,
			48,
			40,
			null,
			[[
				"Data engineers",
				3,
				23
			]]
		],
		[
			"Mining and metals",
			289,
			19,
			36,
			54,
			53,
			[[
				"AI and machine learning",
				53,
				38
			]]
		],
		[
			"Oil and gas",
			291,
			16,
			40,
			35,
			29,
			[[
				"AI and machine learning",
				29,
				38
			], [
				"Project managers",
				11,
				14
			]]
		],
		[
			"Professional services",
			293,
			28,
			39,
			47,
			69,
			[[
				"AI and machine learning",
				69,
				38
			]]
		],
		[
			"Real estate",
			295,
			22,
			40,
			65,
			28,
			[[
				"AI and machine learning",
				28,
				38
			]]
		],
		[
			"Supply chain, logistics and transportation",
			297,
			22,
			40,
			49,
			51,
			[[
				"AI and machine learning",
				51,
				38
			]]
		],
		[
			"Telecommunications",
			299,
			30,
			41,
			46,
			59,
			[
				[
					"AI and machine learning",
					59,
					38
				],
				[
					"Data analysts and scientists",
					42,
					25
				],
				[
					"Digital transformation",
					17,
					25
				]
			]
		],
		[
			"Travel and tourism",
			301,
			20,
			42,
			57,
			71,
			[[
				"AI and machine learning",
				71,
				38
			]]
		],
		[
			"Water and waste management",
			303,
			28,
			34,
			56,
			32,
			[[
				"AI and machine learning",
				32,
				38
			]]
		]
	]
};
// src/data/report.ts
var J = (id, one, many, sign, net, add, lose, page, why, tip, also) => ({
	id,
	one,
	many,
	sign,
	net,
	add,
	lose,
	page,
	why,
	tip,
	also
});
var JOBS = [
	J("ai", "AI specialist", "AI specialists", "AI|specialist", 38, 38, 0, "22, 281 and 299", "Every country and industry in the report that lists this job expects more of it. IT firms expect 45 more for every 100, telecoms 59 more.", "Don’t stop at training models. Learn to ship them, test them and keep them fed with good data.", "artificial intelligence machine learning ml engineer llm deep learning researcher prompt"),
	J("dw", "data warehouse specialist", "data warehouse specialists", "Data|warehousing", 35, 39, 4, "22", "It’s one of the five fastest-growing jobs in the whole report, in any field.", "AI projects get stuck on messy data. Be the person who fixes that, and say so.", "etl snowflake warehouse dwh"),
	J("math", "statistician", "statisticians", "Maths and|statistics", 33, 42, 9, "22 and 24", "Lots of movement here. For every 100 jobs today, 42 new ones open and 9 go away.", "This is the skill people most often lack when they try to switch into a growing job. Teach it as well as use it.", "math mathematician actuary quant statistics"),
	J("big", "big data specialist", "big data specialists", "Big data", 31, 32, 1, "22 and 30", "New technology drives most of the growth, with generative AI out in front.", "Move towards the pipelines and platforms that feed AI.", "hadoop spark platform"),
	J("da", "data scientist", "data scientists and analysts", "Data|scientist", 25, 28, 3, "22, 91 and 299", "Employers expect AI to make this job far more productive, and they still want more people in it. Telecoms expects 42 more for every 100.", "Routine reports will write themselves. Explaining what the numbers mean, and deciding what to do, is the new work employers mention most.", "data analyst analytics science python sql"),
	J("de", "data engineer", "data engineers", "Data|engineer", 23, 26, 3, "24 and 281", "It depends where you are. Malaysia expects 45 more for every 100. Finland expects no growth at all.", "Connecting AI to company systems is employers’ second most popular AI plan. That’s your job description.", "pipeline etl airflow kafka"),
	J("bi", "BI analyst", "BI analysts", "BI analyst", 19, 22, 3, "24, 186 and 200", "It changes a lot by country. Norway expects 8 more for every 100, Romania 26 more.", "Spend less time building dashboards and more time telling people what to do about them.", "business intelligence dashboard tableau power reporting analyst"),
	J("sec", "security manager", "security managers", "Security|manager", 44, 44, 0, "22 and 30", "It’s the fastest-growing job in the entire report. Generative AI is the biggest reason.", "Someone has to write the rules for using AI safely. This job is a natural home for that.", "ciso security management risk compliance grc"),
	J("auto", "automation specialist", "automation specialists", "Automation|specialist", 43, 43, 0, "22 and 30", "It’s the second-fastest growing job in the report, and new technology is behind most of it.", "A good move if you’re a developer who likes wiring systems together.", "process automation rpa workflow integration"),
	J("iot", "IoT specialist", "IoT specialists", "IoT|specialist", 35, 38, 2, "22", "It’s the fourth-fastest growing job in the report, and it rises along with AI.", "Mix hardware or cloud skills with security.", "internet of things embedded hardware firmware electronics"),
	J("info", "security analyst", "security analysts", "Security|analyst", 34, 35, 1, "22, 43 and 50", "Security is the third fastest-growing skill, and 22 in 100 employers struggle to hire for it.", "One of the clearest bets if you’re a developer or an admin who wants a change.", "cyber cybersecurity infosec pentest soc hacker"),
	J("rob", "robotics engineer", "robotics engineers", "Robotics|engineer", 24, 24, 0, "24 and 91", "Almost none of these jobs are expected to go away, and AI should make the people in them much more productive.", "Software people can get in through simulation, control and computer vision.", "robot mechatronics drone vision"),
	J("net", "database and network engineer", "database and network engineers", "Database and|network", 19, 22, 3, "24", "Healthy growth, and much faster than for database admins on their own.", "Breadth pays here. Add cloud and security to what you know about databases or networks.", "cloud architect infrastructure network engineer cisco aws azure"),
	J("ops", "DevOps engineer", "DevOps engineers", "DevOps|engineer", 18, 22, 3, "24 and 96", "Still growing, but employers expect AI to run a lot of this work by itself.", "Move from running the pipelines to setting the limits that AI agents work inside.", "sre site reliability platform kubernetes docker cloud release"),
	J("sys", "systems engineer", "systems engineers", "Systems|engineer", 18, 19, 1, "24 and 96", "Of the computing jobs, this is the one where AI is expected to stay closest to being a helper.", "A fairly safe place to go deep.", "sysadmin system administrator linux windows"),
	J("ict", "IT support technician", "IT support technicians", "IT support", 8, 17, 10, "24", "A bit better than the average job, with a lot of coming and going underneath: 17 new, 10 gone.", "Use it as a way in to security, networks or automation.", "helpdesk help desk service technician operations user support"),
	J("dba", "database admin", "database admins", "Database|admin", 5, 13, 8, "24", "Just under the average for all jobs, which is 6 more for every 100.", "Widen the job. Roles that cover databases and networks together are expected to grow almost four times as fast.", "dba oracle postgres mysql administrator"),
	J("fs", "full-stack engineer", "full-stack engineers", "Full-stack|engineer", 32, 34, 1, "22 and 73", "Four times the growth of ordinary software development, and one of the nearest moves for web developers and testers.", "Own whole features, from database to launch, and let AI do the repetitive parts.", "full stack fullstack node react django rails"),
	J("dt", "digital transformation lead", "digital transformation leads", "Digital|change lead", 25, 25, 1, "24 and 213", "Growing nearly everywhere it shows up. Switzerland expects 32 more for every 100.", "Good if you’re an engineer who likes working with the business side.", "digital transformation consultant change strategy cto cio head"),
	J("fin", "fintech engineer", "fintech engineers", "Fintech|engineer", 24, 26, 3, "24 and 73", "Growing well, and one of the closest jobs to web development and testing.", "Learn how payments, risk and regulation work. That’s what sets you apart.", "finance payments banking trading"),
	J("bc", "blockchain developer", "blockchain developers", "Blockchain|developer", 21, 24, 3, "24", "Fast growth, but the report doesn’t say how many jobs that really is.", "Keep your skills portable. Security and distributed systems travel well.", "crypto web3 solidity smart contract"),
	J("pm", "project manager", "project managers", "Project|manager", 14, 17, 3, "24 and 97", "Better than average, and AI is expected to be mostly a helper here.", "Learn to plan for teams made of people and AI agents.", "scrum master delivery agile program engineering manager team lead"),
	J("prod", "product manager", "product managers", "Product|manager", 11, 14, 3, "24 and 93", "Better than the average job. Using AI to create new products is one of the new kinds of work employers mention.", "Being able to build a prototype yourself with AI is a real advantage.", "product owner po founder startup"),
	J("swe", "software developer", "software developers", "Software|developer", 8, 18, 10, "24 and 281", "About as good as the average job, but a lot changes underneath: 18 new, 10 gone. At IT companies the total doesn’t grow at all.", "The job survives, but it changes. Attach yourself to something that’s growing, like data, security, automation or full-stack.", "programmer coder engineer backend back end mobile ios android app game java python applications student"),
	J("ux", "UX designer", "UI and UX designers", "UI and UX|designer", 3, 17, 14, "24 and 43", "Almost as many of these jobs go away as open up. Even so, design skills are expected to be used more.", "Research, systems and judgement will hold up better than drawing screens.", "ui ux user experience interface interaction product designer figma researcher"),
	J("gd", "graphic designer", "graphic designers", "Graphic|designer", -10, 7, 17, "30 and 77", "Generative AI is the main reason it’s shrinking. The close moves into growing jobs drop from two to one by 2032.", "Move towards product, brand thinking or directing what AI makes.", "graphics visual brand illustrator motion artist"),
	J("qa", "software tester", "software testers", "Software|tester", -16, 6, 22, "22, 77 and 96", "This is where AI is expected to work with the least help from people. The close moves into growing jobs drop from six to three by 2032.", "Somebody has to check what AI produces, and employers say so. Add automation or full-stack to your testing skills.", "qa quality assurance test sdet"),
	J("web", "web developer", "web developers", "Web|developer", -22, 5, 27, "23, 73 and 77", "It’s the fourth-fastest shrinking job in the report. The close moves into growing jobs drop from eight to three by 2032.", "Full-stack and fintech engineering are the closest growing jobs to yours. Moving looks easier now than it will later.", "frontend front end html css javascript wordpress website")
];
var jobOf = (id) => JOBS.find((j) => j.id === id) ?? JOBS.find((j) => j.id === "swe");
var RANKED = [...JOBS].sort((a, b) => a.net - b.net);
var find = (q) => {
	const w = q.toLowerCase().replace(/[^a-z0-9 ]/g, " ").split(/\s+/).filter(Boolean);
	if (!w.length) return [];
	const score = (j) => {
		const own = `${j.one} ${j.many} ${j.sign.replace("|", " ")}`.toLowerCase();
		const more = j.also;
		let n = 0;
		for (const k of w) if (own.split(/[ -]/).some((x) => x.startsWith(k))) n += 3;
		else if (own.includes(k)) n += 2;
		else if (more.split(" ").some((x) => x.startsWith(k))) n += 1.5;
		else if (k.length > 3 && more.includes(k)) n += .5;
		else n -= 1.2;
		return n;
	};
	return JOBS.map((j) => [j, score(j)]).filter((x) => x[1] > 0).sort((a, b) => b[1] - a[1]).map((x) => x[0]);
};
var P = (x) => ({
	name: x[0],
	page: x[1],
	churn: x[2],
	skills: x[3],
	hiring: x[4],
	ai: x[5],
	jobs: x[6]
});
var PLACES = Object.fromEntries([...places_default.Countries, ...places_default.Regions].map((x) => [x[0], P(x)]));
var WORLD = {
	churn: 23,
	skills: 40,
	hiring: 49,
	ai: 38
};
// src/cv/match.ts
var size = Object.fromEntries(ABILITIES.map((a) => [a.id, a.size]));
var COST = [
	[],
	[
		0,
		.3,
		.7,
		1.4
	],
	[
		0,
		.8,
		2,
		4.5
	],
	[
		0,
		1.8,
		4,
		9
	]
];
var ease = (id, have) => {
	let best = 0;
	for (const f of FAMILIES) if (f.includes(id)) {
		const l = f.filter((x) => x !== id).map((x) => have[x]?.s ?? 0).sort((a, b) => b - a);
		best = Math.max(best, (l[0] + l[1] + l[2]) / 3);
	}
	return best * .6;
};
function fits(have) {
	return JOBS.map((j) => {
		let all = 0;
		let got = 0;
		let months = 0;
		const h = [];
		const m = [];
		for (const [id, w] of MADE_OF[j.id]) {
			const s = Math.min(1, (have[id]?.s ?? 0) * 1.15);
			all += w;
			got += w * s;
			if ((have[id]?.s ?? 0) >= .5) h.push([id, w * 10 + s]);
			else m.push([id, w * 10 - size[id]]);
			months += Math.max(0, 1 - s) * COST[w][size[id]] * (1 - ease(id, have));
		}
		const order = (l) => l.sort((a, b) => b[1] - a[1]).map((x) => x[0]);
		return {
			id: j.id,
			fit: got / all,
			have: order(h),
			learn: order(m),
			months: Math.round(months * 10) / 10,
			net: j.net
		};
	}).sort((a, b) => a.months - b.months || b.fit - a.fit);
}
var span = (m) => m < .8 ? "a few weeks" : m < 2 ? "a month or two" : m < 4.5 ? "a few months" : m < 8 ? "about half a year" : m < 14 ? "about a year" : m < 24 ? "a year or two" : "a few years";
var SENIOR = {
	sec: 5,
	dt: 5,
	prod: 2,
	pm: 2
};
var RARE = {
	bc: .15,
	sec: .12,
	rob: .1
};
function picks(all, now, years) {
	const o = all.filter((f) => f.id !== now && !(f.id === "ict" && now) && years >= (SENIOR[f.id] ?? 0));
	const close = (f) => 1 / (1 + f.months / 9);
	const grow = (f) => (Math.min(f.net, 40) + 10) / 50;
	const top = (l, v) => l.sort((a, b) => v(b) - (RARE[b.id] ?? 0) - v(a) + (RARE[a.id] ?? 0))[0];
	const near = top(o.filter((f) => f.net > 0), (f) => close(f) * .8 + f.fit * 1.2 + grow(f) * .15);
	let best = top(o.filter((f) => f !== near && f.net >= 14 && f.months < 15 && f.fit >= .1 && f.have.length > 0), (f) => close(f) * .6 + f.fit * 1.4 + grow(f) * .5 + (f.have.length > 1 ? .15 : 0));
	let brave = top(o.filter((f) => f !== near && f !== best && f.net >= 23 && f.months > near.months && f.months < 18 && f.fit >= .1 && f.have.length > 0), (f) => close(f) * .4 + f.fit * 1.2 + grow(f) * .8);
	if (best && brave && best.months > brave.months) [best, brave] = [brave, best];
	return {
		near,
		best,
		brave
	};
}
// src/cv/me.ts
var ability = Object.fromEntries(ABILITIES.map((a) => [a.id, a]));
var HINTS = {
	ai: "aiuse llm ml",
	data: "ml pipe python sql",
	sec: "secure detect net",
	tech: "fix office",
	agile: "change",
	ideas: "visual ui",
	solve: "code stats fix",
	learn: "sci",
	lead: "lead",
	team: "agile stake",
	risk: "risk test",
	robots: "robo ctrl rpa",
	design: "ui visual",
	teach: "teach",
	maths: "maths stats",
	words: "write",
	code: "code"
};
var ALSO = {
	ai: "code8 git6",
	da: "code4 sci4",
	de: "code7 linux5",
	dw: "code4",
	math: "code4",
	auto: "code6",
	ops: "code5 net4",
	net: "fix6 itsm4",
	sys: "fix6",
	dba: "fix4 net3",
	iot: "net6",
	rob: "git5",
	fs: "code8 test5",
	swe: "web5 sql5",
	web: "code6 test3",
	qa: "code4 web3",
	bc: "web5",
	fin: "web4 test4"
};
var fromGuess = (job, stuck) => {
	const have = {};
	const put = (id, s) => {
		if ((have[id]?.s ?? 0) < s) have[id] = {
			s,
			line: "",
			hit: ""
		};
	};
	for (const [id, w] of MADE_OF[job]) put(id, [
		0,
		.35,
		.62,
		.85
	][w]);
	for (const x of ALSO[job]?.split(" ") ?? []) put(x.slice(0, -1), +x.slice(-1) / 10);
	for (const k of stuck) HINTS[k]?.split(" ").forEach((id, i) => put(id, i ? .45 : .7));
	return {
		title: "",
		id: job,
		years: 5,
		have,
		lines: [],
		guess: true,
		english: true,
		added: []
	};
};
var last = null;
var movesOf = (me) => {
	if (last?.me === me) return last;
	const all = fits(me.have);
	const years = me.guess ? 5 : me.years;
	return last = {
		me,
		all,
		by: Object.fromEntries(all.map((f) => [f.id, f])),
		picks: picks(all, me.id, years)
	};
};
var road = (m, id) => {
	const f = m.by[id];
	const w = Object.fromEntries(MADE_OF[id]);
	return [...f.have.map((a) => ({
		id: a,
		known: true
	})), ...[...f.learn].sort((a, b) => ability[a].size - (w[a] > 1 ? .6 : 0) - (ability[b].size - (w[b] > 1 ? .6 : 0)) || w[b] - w[a]).map((a) => ({
		id: a,
		known: false
	}))];
};
// src/cv/like.ts
var S = (s) => s.trim().split("\n").map((x) => x.trim());
S(`Wrote software in a programming language
    Developed and shipped features in a large code base
    Made a small game and released it for people to play
    Wrote a program that does the calculations
    Fixed bugs and rewrote old code so it runs faster`), S(`Wrote Python scripts and programs
    Used Python to clean files and draw charts`), S(`Built and maintained websites with HTML and CSS
    Made a website for a small local business
    Set up an online shop for a store
    Kept the company website up to date and working on phones`), S(`Built interactive web applications with React
    Developed the front end of a product
    Turned designs into working screens in the browser`), S(`Designed and built APIs and back end services
    Wrote server code that talks to a database
    Built the part of the product that runs on the server
    Made the service handle more requests without slowing down`), S(`Built mobile apps for Android and iPhone
    Made a phone app that thousands of people downloaded
    Published an app for phones and tablets`), S(`Reviewed code and managed versions with Git
    Reviewed other developers' changes before they were merged`), S(`Wrote test cases and found bugs before release
    Checked that software works as expected
    Tried to break the product before users saw it
    Checked every release by hand and reported what was wrong
    Reported problems clearly so developers could repeat them`), S(`Automated the test suite so checks run on every change
    Wrote scripts that click through the site and check the result
    Built a framework for automatic tests`), S(`Designed the architecture of a large system that handles many users
    Decided how the parts of the system work together
    Split one big application into smaller services
    Chose the technology and set the technical direction for the team`), S(`Connected different systems so data flows between them
    Integrated third party services through their APIs
    Made two programs exchange orders and customers automatically
    Linked the shop system with the accounting system`), S(`Wrote queries to pull answers out of a database
    Pulled numbers from the database for other teams
    Looked up records in the database to answer questions`), S(`Built spreadsheets to track and work out numbers
    Kept track of stock and orders in a spreadsheet
    Made a workbook with formulas that the whole team uses`), S(`Made charts and dashboards that show how the business is doing
    Presented reports with key figures to managers
    Drew graphs for the monthly meeting so everyone could see the trend
    Prepared weekly sales reports for management
    Turned numbers into pictures people understand`), S(`Used statistics to test ideas and predict what happens next
    Analysed survey data for significant differences
    Compared two groups to see if the difference was real
    Predicted next year's demand from past figures
    Worked out how sure we can be about a result`), S(`Trained machine learning models to make predictions
    Built a model that predicts which customers will leave
    Trained a program to recognise things from examples
    Taught a computer to sort pictures or messages by itself`), S(`Built an application on top of a large language model
    Created an AI assistant or chatbot
    Made an assistant that answers questions from company documents
    Connected an AI model to our own data`), S(`Put machine learning models into production and watched how they perform
    Kept AI models running and retrained them when results got worse`), S(`Built pipelines that move and clean data every day
    Moved data from many sources into one place
    Collected files from many places every night and loaded them into one system
    Set up a daily job that fetches, cleans and stores data`), S(`Processed terabytes of data across many machines
    Worked with billions of records on a cluster`), S(`Designed the tables of a data warehouse for reporting
    Organised company data so that analysts can find and trust it
    Planned how the data should be structured and stored`), S(`Looked after databases, backups and performance
    Tuned slow queries and planned for recovery
    Made sure no data gets lost when a server fails
    Installed, upgraded and backed up the company databases`), S(`Checked records for mistakes and kept data accurate
    Removed duplicate entries from the customer list
    Entered data carefully and corrected errors
    Kept files and records complete and in order`), S(`Solved hard problems with mathematics
    Built mathematical models
    Used equations to find the best solution
    Won prizes in maths competitions`), S(`Designed experiments and wrote up the results
    Published research in a journal
    Worked in a laboratory and recorded measurements
    Read many studies and summed up what they show`), S(`Ran Linux servers from the command line
    Installed and configured servers`), S(`Managed servers, user accounts and laptops for an office
    Set up computers and email accounts for new employees
    Looked after the computers of the whole company`), S(`Set up and looked after networks, routers and firewalls
    Laid cables and set up wireless internet in a building
    Kept the office network and internet connection running
    Connected branch offices to the head office network`), S(`Moved systems to the cloud and ran them there
    Moved servers from our own building to Amazon or Microsoft
    Kept our cloud costs low`), S(`Described servers in code so they can be rebuilt at any time
    Made setting up a new server a matter of one command`), S(`Packed applications into containers and ran them on Kubernetes
    Ran our services in Docker`), S(`Automated how code is built, tested and released
    Made releases faster, from once a month to every day
    Set up the system that puts new versions live`), S(`Kept systems running and got called when they broke
    Got the site back up after it went down at night
    Watched servers and reacted to alarms
    Kept the service available around the clock`), S(`Wrote scripts that replaced hours of manual work
    Automated a task people used to do by hand
    Let the computer do the copying and saved hours every week
    Replaced a manual report with one that makes itself
    Saved the team time by automating a boring weekly job`), S(`Built bots that fill in forms and move files between office programs
    Automated office paperwork with software robots`), S(`Helped colleagues with computer, printer and login problems
    Repaired computers and laptops
    Reset passwords and helped staff with technical problems
    Solved technical problems for customers over the phone`), S(`Ran IT services to an agreed standard
    Made sure support requests were solved on time`), S(`Protected systems and data from attackers
    Kept outsiders out of company accounts and systems
    Fixed security holes in our software
    Made sure only the right people can see private data`), S(`Watched for attacks and looked into suspicious alerts
    Investigated a break-in to our computer systems
    Noticed strange logins and tracked down where they came from`), S(`Tested systems by attacking them with permission
    Broke into test systems to show how a hacker would do it`), S(`Checked that the organisation follows laws and rules
    Assessed risks and wrote policies
    Made sure we followed the law when handling private records
    Inspected safety rules and reported problems
    Prepared the company for an official inspection`), S(`Wrote firmware for small electronic devices
    Programmed a small controller board that runs a machine`), S(`Designed and tested electronic circuits
    Repaired electronic equipment and replaced broken parts
    Installed and repaired electrical wiring`), S(`Connected sensors and machines to the internet
    Placed sensors that send temperature readings to a phone
    Read meters and machines from a distance`), S(`Programmed robots to move and work on their own
    Built a robot car that finds its own way
    Won a robot competition`), S(`Designed machines and the systems that control them
    Kept factory machines running and adjusted them
    Designed mechanical parts on the computer`), S(`Built software that recognises things in pictures and video
    Counted people or cars from camera images`), S(`Interviewed people to learn what they need
    Watched people use a product and noted where they got stuck
    Asked customers what annoys them and what they wish for
    Sat with people at work to understand how they do it`), S(`Designed the screens of an app and tested them
    Sketched every page before it was built
    Made the product easier to use`), S(`Designed logos, posters and brand materials
    Made flyers, menus and signs for shops
    Created pictures and layouts for magazines and social media`), S(`Edited video and made animations
    Filmed and cut short films with music and titles`), S(`Made products usable for people with disabilities`), S(`Decided what the product should do next and why
    Owned a product roadmap and launched features
    Chose which features to build first after talking with customers
    Took an idea from a sketch to something people pay for`), S(`Looked at how people use a product or campaign and improved it
    Tried two versions of a page and kept the one that worked better
    Grew the number of visitors and sign-ups
    Ran online ads and measured what they brought in`), S(`Wrote guides, articles or reports that people actually read
    Wrote the instructions customers follow
    Wrote letters, speeches and press releases
    Edited texts written by others`), S(`Worked in short sprints with a team
    Met every morning with the team and planned the next two weeks`), S(`Planned a project and delivered it on time
    Coordinated people, budgets and deadlines
    Organised an event for hundreds of people
    Kept a building project on schedule and within the agreed cost
    Planned staff shifts and daily work`), S(`Led a team and helped people grow
    Managed staff, shifts and performance
    Looked after a group of employees and helped them get promoted
    Was responsible for the work of ten people
    Hired and trained the first employees`), S(`Listened to what a business needs and turned it into a plan
    Presented findings to managers and clients
    Turned wishes from the finance department into a clear list for developers
    Kept clients informed and happy during a project
    Brought people with different interests to one agreement`), S(`Changed how an organisation works and brought people along
    Moved a paper process to a digital one
    Introduced a new system and helped everyone get used to it
    Found a better way of working and saved the company money`), S(`Taught classes and explained difficult things simply
    Trained new staff
    Explained lessons to groups of children or teenagers
    Showed new colleagues how everything works
    Helped students prepare for their exams`), S(`Helped customers with questions and complaints in person and by phone
    Welcomed guests and took care of their wishes
    Answered phone calls from customers all day
    Calmed down angry customers and found a solution
    Cared for patients and spoke with their families`), S(`Kept the books, prepared accounts and planned budgets
    Closed the accounts at the end of each month
    Sent out bills and followed up late payments
    Worked out costs and prices`), S(`Built or ran systems that move money
    Worked with payments, loans and bank customers
    Opened accounts and approved loans at a bank`), S(`Wrote smart contracts and blockchain applications`), S(`Chose suppliers and negotiated contracts
    Bought materials and got better prices from suppliers`), S(`Set the direction for a company or department
    Made the case for a big investment
    Started and ran my own business
    Set yearly goals with the owners of the company`), S(`Set up and used business software such as SAP or Salesforce
    Entered orders and customers in the company system`), S(`Used AI tools to work faster
    Uses ChatGPT every day for writing and coding
    Showed colleagues how to use AI in their work`), S(`Checked the output of AI for mistakes and unfair results
    Labelled pictures and texts to train AI`);
// src/cv/brain.ts
var plain = (s) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
// src/cv/words.ts
var NAMES$1 = Object.fromEntries("AI ML MLOps LLM NLP API AWS GCP BI CEO CFO CIO CISO CTO COO CRM CAD DBA DWH ERP ETL GIS GRC HR ICT iOS IoT IT LAN MIS NOC PHP PLC PMO QA RPA SAP ABAP SDE SDET SEO SOC SQL SRE UAT UI UX VBA VFX VP .NET DevOps DevSecOps DataOps Java JavaScript TypeScript Python Android React Angular Vue Node Node.js Oracle Salesforce SharePoint WordPress Drupal Magento Shopify Laravel Django Ruby Rails Golang Rust Scala Kotlin Swift Flutter Hadoop Spark Tableau Linux Unix Windows Microsoft Azure Google Informatica MongoDB PostgreSQL MySQL Selenium Kubernetes C C++ C# R Web3 Solidity Git Excel English French German Spanish Hindi Nepali".split(" ").map((n) => [n.toLowerCase(), n]));
var each = (t, f) => t.replace(/([^\s/&,()|’'-]+)([’']s)?/g, (w, b, s = "") => NAMES$1[b.toLowerCase()] ? NAMES$1[b.toLowerCase()] + s : f(w)).replace(/\bgo (?=dev|eng|prog)/i, "Go ");
/** A shouted or all-lowercase title the usual way: "SENIOR QA ENGINEER" is "Senior QA Engineer". */
var cap = (s) => {
	const t = s.trim().replace(/\s+/g, " ");
	return t === t.toUpperCase() || t === t.toLowerCase() ? each(t, (w) => w[0].toUpperCase() + w.slice(1).toLowerCase()) : t;
};
// src/cv/read.ts
var HEAD = [
	["work", /^(work|professional|employment|relevant|industry|career|job|internship|teaching|research|volunteer(ing)?|project|personal|academic|key|selected|side|freelance)?\s*(and |& )?(experiences?|employment( history| record)?|work history|career history|history|projects?( experience| details| work)?|internships?|volunteer(ing)?( experience| work)?|achievements?|accomplishments|responsibilities)$/],
	["study", /^(education(al)?( details| background| qualifications?| history)?( (and|&) (training|certifications?|qualifications?))?|academics?( background| qualifications?| credentials| details)?|qualifications?|studies|schooling|training|courses?|coursework)$/],
	["skills", /^((technical|core|key|professional|computer|it|hard|soft|main|relevant|other|personal|additional|programming)\s*)?(skills?( (summary|set|details|matrix|highlights))?|competenc(y|ies)|expertise|technolog(y|ies)|tools?|areas? of expertise|strengths|proficienc(y|ies)|tech stack|languages? (and|&) (tools|technologies|frameworks))( (and|&) [a-z ]{3,24})?$/],
	["top", /^((professional|career|executive|personal|brief)\s*)?(summary|profile|objectives?|about( me)?|overview|statement|introduction|bio)$/],
	["other", /^(references?|referees?|hobbies( (and|&) interests)?|interests( (and|&) hobbies)?|(spoken )?languages?( known| spoken)?|personal (details|information|data|particulars)|declaration|awards?( (and|&) (honou?rs|achievements))?|honou?rs( (and|&) awards)?|certifications?( (and|&) \w+)?|certificates|licen[cs]es?( (and|&) certifications?)?|publications|contacts?( (details|information|me))?|extra.?curricular( activities)?)$/]
];
var NOW = /* @__PURE__ */ new Date();
var YEAR = NOW.getFullYear() + NOW.getMonth() / 12;
var MONTHS = "jan feb mar apr may jun jul aug sep oct nov dec".split(" ");
var MON = `(?:${MONTHS.join("|")})[a-z]*`;
var Y4 = "(?:19|20)\\d\\d";
var DAY = `(?:(?:\\d{1,2}(?:st|nd|rd|th)?\\s+)?(${MON})\\.?,?\\s*'?(${Y4}|\\d\\d)(?!\\d)|(?:\\d{1,2}[/.-])?(\\d{1,2})\\s?[/.-]\\s?(${Y4})|(${Y4}))`;
var SPAN = new RegExp(`(?<![\\d/])${DAY}\\s*(?:-|–|—|to|until|till|through|→)+\\s*(?:${DAY}|(present|current|currently|now|till date|to date|till now|date|ongoing|today|heute|actualidad|presente|actual|aujourd'hui|attuale|oggi|heden|nu|atual))`, "gi");
var SINCE = new RegExp(`(?:since|from|seit|depuis|desde|dal|sinds)\\s+${DAY}`, "i");
var when = (m, end) => {
	let v = +(m[1] ?? m[3] ?? m[4]);
	if (v < 100) v += v > 60 ? 1900 : 2e3;
	if (v > YEAR + 12) v -= 57;
	const n = m[0] ? MONTHS.indexOf(m[0].toLowerCase().slice(0, 3)) : m[2] ? +m[2] - 1 : -1;
	return v + (n >= 0 && n < 12 ? (n + (end ? 1 : 0)) / 12 : .5);
};
var dates = (t) => {
	if (!/\d\d/.test(t)) return null;
	let a = 0;
	let b = 0;
	for (const m of t.matchAll(SPAN)) {
		const f = when(m.slice(1, 6), false);
		const l = m[11] ? YEAR : when(m.slice(6, 11), true);
		if (f > 1960 && f <= YEAR + .1 && l >= f && l <= YEAR + 8) {
			a = a ? Math.min(a, f) : f;
			b = Math.max(b, Math.min(l, YEAR));
		}
	}
	if (!a) {
		const m = t.match(SINCE);
		if (m) {
			const f = when(m.slice(1, 6), false);
			if (f > 1960 && f < YEAR) return [f, YEAR];
		}
	}
	return a ? [a, b] : null;
};
var STUDY = /\b(bachelor|master'?s?|b\.? ?sc|m\.? ?sc|b\.? ?tech|m\.? ?tech|b\.? ?e\b|m\.? ?e\b|bca|mca|bba|mba|b\.? ?com|b\.? ?a\b|m\.? ?a\b|ph\.? ?d|diploma|degree|university|college|school|slc|see|\+2|10\+2|high school|graduat\w+|gpa|cgpa|coursework)\b/i;
var BULLET = /^\s*(?:[•●▪■◦○‣⁃∙·*➢➤►▶✓✔»§]|[-–—](?=\s)|o(?=\s+[A-Z])|\d{1,2}[.)](?=\s))+\s*/;
function lines(text) {
	const raw = text.normalize("NFKC").replace(/\r/g, "\n").replace(/[\u200b-\u200d\ufeff\u00ad]/g, "").replace(/[‘’]/g, "'").replace(/[“”]/g, "\"").replace(/([a-z])-\n([a-z])/g, "$1$2").replace(/\s*[•●▪■◦‣⁃➢➤►✓✔]\s*/g, "\n• ").split("\n");
	const join = [];
	for (const r of raw) {
		const t = r.replace(/[ \t\u00a0]+/g, " ").trim();
		if (!t) {
			join.push("");
			continue;
		}
		const last = join[join.length - 1];
		if (last && last.length > 45 && !/[.:;!?]$/.test(last) && /^[a-z(&]/.test(t) && !BULLET.test(t)) join[join.length - 1] = last + " " + t;
		else join.push(t);
	}
	const out = [];
	let part = "top";
	let span = null;
	let gap = 0;
	for (const t0 of join) {
		const t = t0.replace(BULLET, "").trim();
		if (!t) continue;
		const h = plain(t).replace(/[^a-z&+ ]/g, " ").replace(/\s+/g, " ").trim();
		const colon = t.match(/^([A-Za-z&/ ]{4,40})\s*[:|-]\s*(.*)$/);
		const c = colon ? plain(colon[1]).replace(/[^a-z& ]/g, " ").replace(/\s+/g, " ").trim() : "";
		const is = (x) => HEAD.find((k) => k[1].test(x))?.[0];
		const now = t.length < 48 ? is(h) : void 0;
		const lead = !now && c ? is(c) : void 0;
		if (now) {
			part = now;
			span = null;
			continue;
		}
		if (lead) {
			part = lead;
			span = null;
		}
		const d = dates(t);
		if (d) {
			span = d;
			gap = 0;
		} else if (++gap > 14) span = null;
		const p = STUDY.test(t) && t.length < 140 && part !== "work" && part !== "skills" ? "study" : part;
		for (const s of (lead ? colon[2] : t).split(/(?<=[a-z)]{2}[.;!?])\s+(?=[A-Z])/)) {
			if (s.trim().length < 2) continue;
			const bits = s.split(/[,;|/]/).length;
			const words = s.split(/\s+/).length;
			out.push({
				t: s.trim(),
				part: p,
				from: span?.[0] ?? 0,
				to: span?.[1] ?? 0,
				list: bits > 2 && words / bits < 3.2
			});
		}
	}
	return out;
}
var esc = (w) => w.replace(/[.*+?^${}()|[\]\\/&]/g, "\\$&");
var names$1;
var titles = () => names$1 ??= [...Object.entries(TITLES), ["", OTHER$1]].flatMap(([id, l]) => l.split("|").map((w) => ({
	w,
	id
}))).sort((a, b) => b.w.length - a.w.length).map(({ w, id }) => ({
	id,
	re: new RegExp(`(?<![a-z])${esc(w).replace(/ |-/g, "[ -]?")}(?![a-z])`, "i")
})).concat(LOOSE.map(([w, id]) => ({
	id,
	re: new RegExp(`(?<![\\w.])(?:${w})(?![a-z])`, "i")
})));
var LEVEL = /\b(senior|sr\.?|junior|jr\.?|lead|principal|staff|chief|head|associate|assistant|trainee|intern)\s*$/i;
var NOT = /\b(for|with|to|by|of|and|the|a|an|our|other|reporting|managed|supervis\w+|under|from|helped|support\w*|team|become|as well as)\s*$/i;
function past(L) {
	const out = [];
	L.forEach((l, at) => {
		if (l.part === "other" || l.t.length > 170 || l.part === "skills" && (l.list || l.t.length > 60) || l.part === "study" && STUDY.test(l.t)) return;
		for (const n of titles()) {
			const m = n.re.exec(l.t);
			if (!m) continue;
			const before = l.t.slice(0, m.index);
			const up = before.match(LEVEL);
			const start = up ? before.length - up[0].length : m.index;
			const lead = before.slice(0, start);
			if (NOT.test(lead)) break;
			const near = Math.max(...[
				-2,
				-1,
				0,
				1,
				2
			].map((k) => {
				const o = L[at + k];
				return o && dates(o.t) ? 1 : 0;
			}));
			const words = lead.trim() ? lead.trim().split(/\s+/).length : 0;
			const first = l.t.trimStart()[0];
			if (!(words <= 6 && (l.t.length < 90 || !!dates(l.t)) && first === first?.toUpperCase()) && !(words <= 8 && at < 14)) break;
			const d = dates(l.t) ?? [
				1,
				2,
				-1,
				-2
			].map((k) => L[at + k] && dates(L[at + k].t)).find(Boolean) ?? null;
			out.push({
				title: cap(l.t.slice(start, m.index + m[0].length)),
				id: n.id,
				from: d?.[0] ?? 0,
				to: d?.[1] ?? 0,
				at,
				score: (d ? 3 + (d[1] > YEAR - .2 ? 6 : 0) + (d[1] - 2e3) / 6 : 0) + (at < 6 ? 5 : 0) + (l.part === "work" ? 2 : l.part === "study" || l.part === "skills" ? -1 : 0) + (near ? 1 : 0) - words * .3 - at / 200
			});
			break;
		}
	});
	return out.sort((a, b) => b.score - a.score);
}
new Set("code python web react api mobile git autotest sql ml llm pipe spark model dba linux office net cloud iac ctr cicd watch secure detect embed robo chain".split(" "));
var hiring_default = {
	date: "2026-12-04",
	places: {
		"US": {
			"software": [82, 67],
			"data": [62, 61],
			"it": [73, 64],
			"project": [122, 103],
			"design": [88, 80]
		},
		"GB": {
			"software": [61, 63],
			"data": [48, 55],
			"it": [49, 57],
			"project": [76, 81],
			"design": [61, 63]
		},
		"DE": {
			"software": [46, 57],
			"data": [65, 88],
			"it": [61, 78],
			"project": [79, 88],
			"design": [80, 93]
		},
		"FR": {
			"software": [51, 56],
			"it": [65, 73],
			"project": [67, 76],
			"design": [72, 96]
		},
		"CA": {
			"software": [75, 83],
			"data": [89, 97],
			"it": [70, 66],
			"project": [127, 109],
			"design": [75, 74]
		},
		"AU": {
			"software": [97, 113],
			"data": [74, 90],
			"it": [110, 100],
			"project": [145, 122],
			"design": [92, 98]
		}
	}
};
// src/data/opinions.ts
var G = (group, change, near) => ({
	group,
	change,
	near
});
var DEVS = "software developers";
var OTHER = "other computer occupations";
var BUREAU = {
	ai: G("computer research scientists", 21.8, true),
	dw: G("database architects", 9.4),
	math: G("statisticians", 11),
	big: G("data scientists", 34.6, true),
	da: G("data scientists", 34.6),
	de: G("database architects", 9.4, true),
	bi: G("data scientists", 34.6),
	sec: G("IT managers", 15.8, true),
	auto: G("computer systems analysts", 7.9, true),
	iot: G("computer hardware engineers", 9.1, true),
	info: G("information security analysts", 21),
	rob: G("other engineers", 3.7),
	net: G("database and network administrators and architects", 1.1),
	ops: G(DEVS, 10.2, true),
	sys: G(OTHER, 5.1),
	ict: G("computer support specialists", -2.7),
	dba: G("database administrators", -.1),
	fs: G(DEVS, 10.2),
	dt: G("IT managers", 15.8, true),
	fin: G(DEVS, 10.2, true),
	bc: G(OTHER, 5.1),
	pm: G("project management specialists", 6.7),
	prod: G("marketing managers", 6.9, true),
	swe: G(DEVS, 10.2),
	ux: G("web and digital interface designers", 6),
	gd: G("graphic designers", -1.7),
	qa: G("software testers", 5.7),
	web: G("web developers", 3.8)
};
var BUREAU_AVERAGE = 3.5;
var ads = hiring_default;
var ADS_DATE = ads.date;
var ADS_PLACES = [
	[
		"US",
		"US",
		"the US"
	],
	[
		"GB",
		"UK",
		"the UK"
	],
	[
		"DE",
		"Germany",
		"Germany"
	],
	[
		"FR",
		"France",
		"France"
	],
	[
		"CA",
		"Canada",
		"Canada"
	],
	[
		"AU",
		"Australia",
		"Australia"
	]
];
var KIND = {
	...Object.fromEntries([
		"dw",
		"math",
		"big",
		"da",
		"de",
		"bi"
	].map((id) => [id, "data"])),
	...Object.fromEntries([
		"sec",
		"info",
		"net",
		"sys",
		"ict",
		"dba"
	].map((id) => [id, "it"])),
	pm: "project",
	gd: "design",
	ux: "design"
};
var NAMES = {
	software: "Software",
	data: "Data",
	it: "IT support and systems",
	project: "Project management",
	design: "Design and arts"
};
/** Job ads for work like this, for every 100 there were in February 2020. */
function adsFor(job, place) {
	const here = ads.places[place];
	const kind = here[KIND[job]] ? KIND[job] : "software";
	const [now, before] = here[kind];
	return {
		name: NAMES[kind],
		now,
		before
	};
}
var way = (n) => n > 2 ? 1 : n < -2 ? -1 : 0;
/** Do the two forecasts point the same way? */
function verdict(j) {
	const a = way(j.net);
	const b = way(BUREAU[j.id].change);
	if (a && a === -b) return "They don’t agree";
	if (a === b) return a > 0 ? "Both see growth" : a < 0 ? "Both see it shrink" : "Both see little change";
	return "They half agree";
}
// src/data/roadmaps.ts
var ROADMAPS = {
	ai: ["ai-engineer", "AI Engineer"],
	dw: [
		"data-engineer",
		"Data Engineer",
		"it covers data warehouses like Snowflake and BigQuery"
	],
	math: [
		"ai-data-scientist",
		"AI and Data Scientist",
		"it starts with maths and statistics"
	],
	big: [
		"data-engineer",
		"Data Engineer",
		"it covers big data tools like Spark and Hadoop"
	],
	da: ["ai-data-scientist", "AI and Data Scientist"],
	de: ["data-engineer", "Data Engineer"],
	bi: ["bi-analyst", "BI Analyst"],
	sec: [
		"cyber-security",
		"Cyber Security",
		"it goes all the way up to the certificates security managers take"
	],
	auto: [
		"ai-agents",
		"AI Agents",
		"it’s about software that gets work done in other systems"
	],
	iot: [
		"c",
		"C",
		"many small devices are programmed in it"
	],
	info: ["cyber-security", "Cyber Security"],
	rob: [
		"cpp",
		"C++",
		"a lot of robot software is written in it"
	],
	net: [
		"network-engineer",
		"Network Engineer",
		"it covers the network half of the job"
	],
	ops: ["devops", "DevOps"],
	sys: [
		"devops",
		"DevOps",
		"it covers Linux, networks and watching live systems"
	],
	ict: [
		"cyber-security",
		"Cyber Security",
		"its first part is hardware, office software and networks"
	],
	dba: ["postgresql-dba", "PostgreSQL DBA"],
	fs: ["full-stack", "Full Stack"],
	dt: [
		"engineering-manager",
		"Engineering Manager",
		"it covers strategy and changing how teams work"
	],
	fin: [
		"backend",
		"Backend",
		"it covers databases, APIs and security, though not payments"
	],
	bc: ["blockchain", "Blockchain"],
	pm: [
		"engineering-manager",
		"Engineering Manager",
		"it covers planning, risks and working with the business side"
	],
	prod: ["product-manager", "Product Manager"],
	swe: [
		"backend",
		"Backend",
		"it covers code, databases, APIs and testing"
	],
	ux: ["ux-design", "UX Design"],
	gd: [
		"product-design",
		"Product Design",
		"it covers layout, colour and type"
	],
	qa: ["qa", "QA"],
	web: ["frontend", "Frontend"]
};
var roadmapAt = (id) => `https://roadmap.sh/${ROADMAPS[id][0]}`;
// src/data/tasks.json
var tasks_default = {
	"11-2021.00": {
		"950": true,
		"951": true,
		"952": false,
		"954": false,
		"958": true,
		"963": false,
		"964": false,
		"20709": true
	},
	"11-3021.00": {
		"966": false,
		"968": false,
		"969": false,
		"971": false,
		"975": false,
		"977": false,
		"978": false,
		"15198": true
	},
	"15-1211.00": {
		"3464": true,
		"3465": true,
		"3466": true,
		"3468": false,
		"3469": false,
		"3474": true,
		"3478": true,
		"3482": true
	},
	"15-1212.00": {
		"5314": false,
		"5315": false,
		"5316": false,
		"5317": true,
		"5320": true,
		"5321": false,
		"5322": true,
		"5323": false
	},
	"15-1221.00": {
		"14623": true,
		"14624": true,
		"14625": false,
		"14626": false,
		"14628": false,
		"14629": true,
		"14633": false,
		"14634": false
	},
	"15-1232.00": {
		"1282": true,
		"1283": true,
		"1284": false,
		"1285": false,
		"1286": false,
		"1287": false,
		"1288": true,
		"1289": false
	},
	"15-1242.00": {
		"1299": true,
		"1300": true,
		"1301": true,
		"1303": false,
		"1305": true,
		"21649": true,
		"21650": true,
		"21651": false
	},
	"15-1243.01": {
		"16118": true,
		"16120": true,
		"16121": false,
		"16124": true,
		"16126": true,
		"16127": true,
		"16128": true,
		"16132": true
	},
	"15-1244.00": {
		"1317": false,
		"1318": true,
		"1319": true,
		"1320": false,
		"1324": false,
		"1330": false,
		"15205": true,
		"15206": false
	},
	"15-1252.00": {
		"21661": true,
		"21662": true,
		"21664": true,
		"21666": false,
		"21669": true,
		"21670": true,
		"21671": false,
		"21673": true
	},
	"15-1253.00": {
		"14638": false,
		"14639": true,
		"14640": false,
		"14641": true,
		"14642": false,
		"14648": false,
		"14652": false,
		"14653": true
	},
	"15-1254.00": {
		"14694": true,
		"14695": false,
		"14698": false,
		"14700": true,
		"14704": true,
		"14707": true,
		"14710": false,
		"14711": false
	},
	"15-1255.00": {
		"21685": true,
		"21691": false,
		"21692": true,
		"21702": false,
		"21704": true,
		"21706": false,
		"21711": true,
		"21714": true
	},
	"15-1299.08": {
		"14666": false,
		"14673": true,
		"14674": true,
		"14675": false,
		"14676": false,
		"14677": false,
		"14678": true,
		"14689": false
	},
	"15-1299.09": {
		"16152": false,
		"16154": false,
		"16155": true,
		"16156": false,
		"16157": true,
		"16159": false,
		"16163": true,
		"16169": false
	},
	"15-2041.00": {
		"8953": true,
		"8955": true,
		"8956": false,
		"8957": true,
		"8958": false,
		"8961": true,
		"8966": true,
		"20194": false
	},
	"15-2051.01": {
		"16134": true,
		"16139": true,
		"16140": false,
		"16141": true,
		"16142": false,
		"16144": true,
		"16146": true,
		"16150": true
	},
	"17-2061.00": {
		"7391": false,
		"7392": false,
		"7393": false,
		"7396": false,
		"7398": false,
		"7399": false,
		"7402": true,
		"7407": false
	},
	"17-2199.08": {
		"16511": true,
		"16512": false,
		"16516": false,
		"16517": false,
		"16521": true,
		"16522": false,
		"16530": false,
		"21057": false
	},
	"27-1024.00": {
		"299": false,
		"300": true,
		"301": true,
		"303": false,
		"304": false,
		"305": false,
		"306": true,
		"307": false
	}
};
// src/data/tasks.ts
var WORDS = {
	"11-2021.00": {
		20709: ["Run campaigns", "Plan and run the marketing for a product, together with the ad team."],
		958: ["Forecast sales", "Forecast sales and watch the market, so the product keeps earning."],
		951: ["Set the strategy", "Work out who the product is for and how to win them over."],
		954: ["Hire and coach", "Hire and train people, and look after their daily work."],
		952: ["Check the money", "Check whether a product idea is worth its budget."],
		950: ["Set prices", "Pick prices that work for the company and still feel fair to customers."],
		963: ["Research the market", "Start market research, or make sense of what it found."],
		964: ["Spot demand", "Talk with buyers about what people will want next."]
	},
	"11-3021.00": {
		966: ["Backups and security", "Look after backups, security and the help desk."],
		968: ["Run the team’s day", "Set priorities, standards and deadlines for the team."],
		975: ["Work across teams", "Sit down with other teams and suppliers to sort out problems."],
		978: ["Review plans", "Go through project plans and line up who does what."],
		969: ["Hand out work", "Give work to developers and analysts, and review it."],
		15198: ["Help users", "Help people when their computer lets them down."],
		971: ["Plan for disasters", "Plan the systems, keep data safe and be ready for the worst day."],
		977: ["Hire and train", "Hire, train and look after people."]
	},
	"15-1211.00": {
		3464: ["Help people", "Help people when a program or a computer stops working."],
		3465: ["Test and monitor", "Test systems, install them and keep an eye on them."],
		3482: ["Solve with software", "Use software to solve a business problem, like stock control or costs."],
		3468: ["Connect systems", "Link up a company’s systems so they can share information."],
		3466: ["Write code", "Write code for apps, servers and the web."],
		3474: ["Design systems", "Work out what a company needs and design a system for it."],
		3478: ["Find and fix bugs", "Read the logs and numbers, find what’s wrong in the code and fix it."],
		3469: ["Agree with bosses", "Talk with managers until everyone agrees how the system should work."]
	},
	"15-1212.00": {
		5314: ["Plan the defence", "Plan how to keep files from being changed, lost or leaked."],
		5316: ["Watch for threats", "Follow the news on viruses and decide when to update the defences."],
		5321: ["Encrypt and block", "Encrypt data on the move and set up firewalls."],
		5320: ["Test the defences", "Look for risks and test whether the security really works."],
		5317: ["Manage access", "Change who can get in, and fix errors in the security settings."],
		5323: ["Handle rule breaking", "Look into broken security rules and talk to the people involved."],
		5322: ["Write the rules", "Write down the security rules, the tests and the emergency plan."],
		5315: ["Talk to users", "Talk with people about what data they need and what went wrong."]
	},
	"15-1221.00": {
		14623: ["Solve hard problems", "Take a hard problem apart and solve it with software and hardware."],
		14626: ["Invent new things", "Use theory to create new technology, or a new use for it."],
		14624: ["Plan the work", "Plan who does what, and when."],
		14634: ["Keep systems up", "Look after the network, keep it safe and keep it running."],
		14628: ["Win people over", "Meet managers and suppliers, and get them on board."],
		14633: ["Design computers", "Design computers and the software that runs them."],
		14629: ["Turn it into maths", "Turn a messy problem into a model a computer can solve."],
		14625: ["Judge ideas", "Read a project plan and say whether it can work."]
	},
	"15-1232.00": {
		1285: ["Watch the systems", "Keep an eye on how the computers do each day."],
		1286: ["Set up equipment", "Set up computers, cables and software for people."],
		1288: ["Work out the fault", "Read the manual, ask questions and run checks until you find the fault."],
		1282: ["Answer questions", "Answer questions about software and computers."],
		1284: ["Do small repairs", "Install parts and do small repairs by hand."],
		1289: ["Ask what’s needed", "Ask people what a new system has to do."],
		1283: ["Run commands", "Type commands and watch whether the system does the right thing."],
		1287: ["Keep records", "Write down the problems, the fixes and the installs."]
	},
	"15-1242.00": {
		1299: ["Change databases", "Change how a database is built, or guide the people who do."],
		1301: ["Keep data safe", "Plan the security that stops data being damaged or leaked."],
		21649: ["Upgrade", "Plan and install upgrades that make the database faster."],
		1305: ["Decide who gets in", "Decide who can see and change each part of the data."],
		21651: ["Test changes", "Test a change before it reaches everyone."],
		1300: ["Fix errors", "Test programs and databases, and fix what’s wrong."],
		1303: ["Teach people", "Train people and answer their questions."],
		21650: ["Help juniors", "Help newer colleagues and clients when they’re stuck."]
	},
	"15-1243.01": {
		16132: ["Plan the data flow", "Plan how data is collected, cleaned and loaded."],
		16121: ["Check the data", "Check that the data is right, complete and in order."],
		16124: ["Map the data", "Work out which piece of data goes where between systems."],
		16126: ["Pull data out", "Build the steps that pull data out of other systems."],
		16128: ["Build tables", "Design and build the database that holds it all."],
		16127: ["Set the standards", "Set rules for how data is named and organised."],
		16118: ["Fix what breaks", "Find out why the warehouse is stuck, and get it going again."],
		16120: ["Write programs", "Write new programs, or change old ones, to fit what people need."]
	},
	"15-1244.00": {
		1319: ["Secure the network", "Plan and set up the security for data and machines."],
		1317: ["Back up and recover", "Make the backups, and bring everything back after a crash."],
		15205: ["Find the fault", "Find out what’s broken, fix it and swap the bad part."],
		1318: ["Run the network", "Look after the network, the servers and their settings."],
		15206: ["Email and antivirus", "Set up email and virus protection, and keep them working."],
		1324: ["Talk to users", "Talk with people about the problems they have."],
		1320: ["Watch the screens", "Watch how the network is doing and who is on it."],
		1330: ["Keep a log", "Write down what was fixed, and when."]
	},
	"15-1252.00": {
		21671: ["Watch it run", "Watch the live system and make sure it does what it should."],
		21662: ["Work out the need", "Work out what users need, and whether it fits the time and money."],
		21669: ["Test and document", "Write tests, code and the documents that go with them."],
		21664: ["Design with others", "Talk with engineers and others to design a system and learn its limits."],
		21666: ["Get it installed", "Get everyone lined up to put a new system in place."],
		21670: ["Fix and improve", "Fix bugs in existing software, make it faster or move it to something new."],
		21673: ["Write reports", "Write up how a project is going and what it should do."],
		21661: ["Plan changes", "Work out which system to add or change, and plan it."]
	},
	"15-1253.00": {
		14642: ["Find problems", "Use the software, find what’s wrong and write it down."],
		14641: ["Report bugs", "Write bug reports that a developer can work with."],
		14640: ["Build tests", "Build tests for the hard cases, old bugs and ease of use."],
		14638: ["Plan the tests", "Decide what to test, and how."],
		14648: ["Write down the steps", "Write the test steps so anyone can repeat them."],
		14653: ["Advise developers", "Tell developers what would make the software better to use."],
		14652: ["Run test tools", "Set up the testing tools, use them and keep them working."],
		14639: ["Test changes", "Test a change before it goes live."]
	},
	"15-1254.00": {
		14707: ["Write code", "Write the code behind a site or an app."],
		14694: ["Build sites", "Design, build and look after websites."],
		14698: ["Back up sites", "Keep copies of a site, ready for when something goes wrong."],
		14711: ["Pick the tools", "Choose the languages and tools for the job."],
		14700: ["Check the code", "Check that code is clean and works in every browser."],
		14704: ["Build databases", "Build the database that a site needs."],
		14710: ["Test the site", "Test the site on schedule and after every change."],
		14695: ["Keep it fresh", "Update the site, or tell others what to update."]
	},
	"15-1255.00": {
		21702: ["Fix what users hit", "Find what trips people up, and fix it or pass it on."],
		21692: ["Build sites", "Design, build and look after websites."],
		21714: ["Write code", "Write the code behind a site or an app."],
		21706: ["Test the site", "Test the site on schedule and after every change."],
		21685: ["Plan the shop", "Plan with managers how to sell online, and fit it into the site."],
		21704: ["Keep learning", "Keep up with new web technology."],
		21711: ["Answer emails", "Answer emails from users, or set up replies that send themselves."],
		21691: ["Make prototypes", "Make a first version people can click through."]
	},
	"15-1299.08": {
		14666: ["Ask what’s needed", "Talk with people until you know what the system has to do."],
		14677: ["Compare parts", "Look into the options and say which part to use."],
		14674: ["Write security guides", "Tell customers and installers how to set a system up safely."],
		14676: ["Lead the build", "Lead a whole system, from the first idea to daily use."],
		14689: ["Lead the install", "Guide the people who put in the machines and the software."],
		14675: ["Watch for trouble", "Watch a running system and spot problems early."],
		14673: ["Pick the parts", "Work out which data, machines and software people need."],
		14678: ["Keep it updated", "Install, update and look after machines and software."]
	},
	"15-1299.09": {
		16169: ["Keep it on track", "Keep a project on time, on budget and on topic."],
		16154: ["Sort out problems", "Talk with the team, find what’s stuck and get it moving."],
		16157: ["Track progress", "Follow what’s done and what’s due."],
		16152: ["Hand over the work", "Deliver the finished work, and make sure it’s good enough."],
		16155: ["Learn what people want", "Find out what customers need now, and what they’ll need next."],
		16159: ["Change the plan", "Decide when the plan has to change."],
		16156: ["Run meetings", "Set up the meetings and lead them."],
		16163: ["Guide the team", "Line up what each person on the project does."]
	},
	"15-2041.00": {
		8956: ["Find what matters", "Read the data and tell a real difference from chance."],
		8958: ["Question the method", "Judge whether the data was collected in a way you can trust."],
		8953: ["Report results", "Put the results into graphs, charts and tables."],
		8957: ["Clean the data", "Sort the raw data, find mistakes and correct for gaps."],
		8966: ["Design experiments", "Design experiments and samples, and try them out."],
		8955: ["Spot trends", "Find patterns in data, and what might be bending them."],
		20194: ["Present in person", "Stand up and explain the results to clients or colleagues."],
		8961: ["Plan research", "Plan a study that will hold up."]
	},
	"15-2051.01": {
		16150: ["Make reports", "Make reports that managers and clients use to decide."],
		16139: ["Keep tools updated", "Look after dashboards, databases and the tools behind them."],
		16140: ["Get it there in time", "Make sure the right numbers reach people in time."],
		16134: ["Fix dashboards", "Help when a report or a dashboard stops working."],
		16141: ["Spot trends", "Find trends in an industry or a region that matter to the business."],
		16142: ["Write the brief", "Write down what a new report or dashboard has to show."],
		16144: ["Build dashboards", "Build new tools, with the data behind them."],
		16146: ["Collect data", "Gather data from reports, public sources and paid ones."]
	},
	"17-2061.00": {
		7391: ["Keep learning", "Keep up with new technology."],
		7407: ["Design hardware", "Design chips, boards and the devices around them."],
		7399: ["Fit it to software", "Check with other engineers that hardware and software fit together."],
		7396: ["Build prototypes", "Build a first version, test it and change it."],
		7402: ["Write the specs", "Write down exactly what the hardware has to do."],
		7393: ["Test hardware", "Test devices and record what they really do."],
		7398: ["Guide technicians", "Guide the technicians and designers who help."],
		7392: ["Help other teams", "Answer technical questions from sales, suppliers and other engineers."]
	},
	"17-2199.08": {
		16512: ["Approve designs", "Check designs, sums and costs, and sign them off."],
		16517: ["Read the sensors", "Make sense of what the sensors are saying."],
		16521: ["Fix robot code", "Find and fix the bugs in a robot’s program."],
		21057: ["Build and test", "Build robots, set them up and test them."],
		16516: ["Back up programs", "Keep copies of a robot’s program and settings."],
		16511: ["Give support", "Help the people who use the robots when something goes wrong."],
		16522: ["Design the hand", "Design the tool at the end of a robot’s arm."],
		16530: ["Design robots", "Design whole robots, vehicles that drive themselves and how they see."]
	},
	"27-1024.00": {
		307: ["Lay out pages", "Put a layout together on the computer for a client or a boss."],
		304: ["Give feedback", "Look over final layouts and say what could be better."],
		300: ["Choose type and size", "Decide the size and place of pictures and words, and pick the type."],
		306: ["Make logos", "Make logos, web graphics and product pictures."],
		299: ["Come up with ideas", "Come up with a concept and sketch the first versions."],
		301: ["Make images", "Use software to make new images."],
		305: ["Talk to clients", "Talk with clients about how it should look."],
		303: ["Draw", "Draw charts, illustrations and other art."]
	}
};
var DEV = ["15-1252.00", "a software developer"];
var LIST = {
	ai: [
		"15-1221.00",
		"a computer research scientist",
		"near"
	],
	dw: ["15-1243.01", "a data warehousing specialist"],
	math: ["15-2041.00", "a statistician"],
	big: [
		"15-1243.01",
		"a data warehousing specialist",
		"near"
	],
	da: [
		"15-2051.01",
		"a business intelligence analyst",
		"near"
	],
	de: [
		"15-1243.01",
		"a data warehousing specialist",
		"near"
	],
	bi: ["15-2051.01", "a business intelligence analyst"],
	sec: [
		"15-1212.00",
		"a security analyst",
		"near"
	],
	auto: [
		"15-1211.00",
		"a systems analyst",
		"near"
	],
	iot: [
		"17-2061.00",
		"a hardware engineer",
		"near"
	],
	info: ["15-1212.00", "a security analyst"],
	rob: ["17-2199.08", "a robotics engineer"],
	net: ["15-1244.00", "a network administrator"],
	ops: [...DEV, "near"],
	sys: ["15-1299.08", "a systems engineer"],
	ict: ["15-1232.00", "a computer support specialist"],
	dba: ["15-1242.00", "a database administrator"],
	fs: DEV,
	dt: [
		"11-3021.00",
		"an IT manager",
		"near"
	],
	fin: [...DEV, "near"],
	bc: [...DEV, "near"],
	pm: ["15-1299.09", "an IT project manager"],
	prod: [
		"11-2021.00",
		"a marketing manager",
		"near"
	],
	swe: DEV,
	ux: ["15-1255.00", "a web and digital interface designer"],
	gd: ["27-1024.00", "a graphic designer"],
	qa: ["15-1253.00", "a software tester"],
	web: ["15-1254.00", "a web developer"]
};
var DUTIES = Object.fromEntries(Object.entries(tasks_default).map(([code, list]) => [code, Object.entries(list).map(([id, ai]) => ({
	sign: WORDS[code][id][0],
	says: WORDS[code][id][1],
	ai
})).sort((a, b) => Number(b.ai) - Number(a.ai))]));
/** The eight main tasks of a job. */
var dutiesOf = (id) => DUTIES[LIST[id][0]];
/** How many of the eight people already hand to an AI. */
var helped = (id) => dutiesOf(id).filter((d) => d.ai).length;
/** Whose list of tasks it is. near: not this job's own, only the closest one there is. */
var listOf = (id) => ({
	who: LIST[id][1],
	near: LIST[id].length > 2
});
// src/agent/answers.ts
var SITE = "https://jobs.wanderpx.com";
/** Something the caller can put right. The message says how. */
var Unknown = class extends Error {};
var more = (n) => n === 0 ? "no change" : `${Math.abs(n)} ${n < 0 ? "fewer" : "more"} for every 100 today`;
var list = (l) => l.map((x) => `- ${x}`).join("\n");
var names = (ids) => ids.map((id) => ability[id].name).join(", ");
var REPORT = "World Economic Forum, Future of Jobs Report 2027: what over 1,500 large employers expect from 2027 to 2032, not a forecast. The job figures were measured from a chart on page 24, so allow about one either way.";
var OURS = "The matches, the learning times and the advice are Wander Jobs' own rough estimates, not the report's.";
var sources = (...l) => `Sources\n${list([...l, `See it acted out at ${SITE}`])}`;
/** Finds one of the 28 jobs by its id, its name or a job title people use for it. */
function findJob(said) {
	const q = said.trim().slice(0, 80);
	const low = q.toLowerCase();
	const own = JOBS.find((j) => [
		j.id,
		j.one,
		j.many
	].some((x) => x.toLowerCase() === low));
	if (own) return own;
	const title = past(lines(q.charAt(0).toUpperCase() + q.slice(1)))[0]?.id;
	const near = find(q);
	if (title) return jobOf(title);
	if (near[0]) return near[0];
	throw new Unknown(`There is no tech job like "${q}" here. These are the ones there are:\n${jobNames()}\nFor someone who works outside tech, leave their job out and give their abilities instead.`);
}
var jobNames = () => JOBS.map((j) => `${j.id}: ${j.one}`).join("\n");
var listJobs = () => [
	"The 28 tech jobs, from the fastest growing to the fastest shrinking. The number is the change by 2032 for every 100 jobs today, worldwide.",
	[...RANKED].reverse().map((j) => `${j.id}: ${j.one}, ${j.net > 0 ? "+" : ""}${j.net}`).join("\n"),
	`The average for all jobs, in tech or not, is +6.`,
	sources(REPORT)
].join("\n\n");
function outlook(said) {
	const j = findJob(said);
	const us = BUREAU[j.id];
	const who = listOf(j.id);
	const [, name, why] = ROADMAPS[j.id];
	return [
		`${j.one} (${j.id})`,
		`By 2032, worldwide: ${more(j.net)}. ${j.add} new ones open and ${j.lose} go away. All jobs together: ${more(6)}.\n${j.why} (report p. ${j.page})`,
		`Second opinions. ${verdict(j)}.\n${list([`US Bureau of Labor Statistics, 2025 to 2035: ${more(us.change)}, for ${us.group}${us.near ? `. It has no figure for ${j.many}, this is the closest` : ""}. All US jobs: ${more(BUREAU_AVERAGE)}.`, `Job ads on Indeed for "${adsFor(j.id, "US").name}" on ${ADS_DATE}, where 100 is February 2020: ${ADS_PLACES.map(([id, place]) => {
			const { now, before } = adsFor(j.id, id);
			return `${place} ${now} (a year before: ${before})`;
		}).join(", ")}.`])}`,
		`What the job is, and what people already hand to an AI (${helped(j.id)} of the 8 main tasks of ${who.who}${who.near ? ", the closest job on the US list" : ""}):\n${list(dutiesOf(j.id).map((d) => `${d.sign}: ${d.says}${d.ai ? " [AI is used for this]" : ""}`))}`,
		`What it is made of, most important first: ${names([...MADE_OF[j.id]].sort((a, b) => b[1] - a[1]).map((x) => x[0]))}.`,
		`Advice: ${j.tip}`,
		`Learn it step by step: ${name}, ${roadmapAt(j.id)}${why ? ` (the closest roadmap: ${why})` : ""}`,
		sources(REPORT, "US Bureau of Labor Statistics, Employment Projections 2025 to 2035.", "Indeed Hiring Lab, CC BY 4.0.", "O*NET 31.1 Database by USDOL/ETA, CC BY 4.0, shortened and put in other words. USDOL/ETA has not approved, endorsed, or tested these modifications.", "Anthropic Economic Index, CC BY. It covers one product, Claude, in August and November 2025, so a task without a mark wasn't seen much, not impossible.", OURS)
	].join("\n\n");
}
function compare(said) {
	const all = [...new Set(said.map(findJob))];
	if (all.length < 2) throw new Unknown("Give at least two different jobs to compare.");
	return [...all.map((j) => [`${j.one} (${j.id})`, list([
		`By 2032, worldwide: ${more(j.net)} (${j.add} new, ${j.lose} gone, report p. ${j.page})`,
		`US forecast to 2035: ${more(BUREAU[j.id].change)}${BUREAU[j.id].near ? `, for the closest group it has, ${BUREAU[j.id].group}` : ""}. ${verdict(j)}.`,
		`AI is already used for ${helped(j.id)} of its 8 main tasks`,
		`The heart of it: ${names(MADE_OF[j.id].filter((x) => x[1] === 3).map((x) => x[0]))}`
	])].join("\n")), sources(REPORT, "US Bureau of Labor Statistics, O*NET 31.1 (CC BY 4.0, changed) and the Anthropic Economic Index (CC BY).", OURS)].join("\n\n");
}
var listAbilities = () => [
	"The 70 abilities that tech jobs are made of, and how long each takes to learn from nothing.",
	ABILITIES.map((a) => `${a.id}: ${a.name} (${[
		"",
		"weeks",
		"months",
		"a year or so"
	][a.size]})`).join("\n"),
	"Levels: 1 studied or only mentioned, 2 used at work, 3 a main part of the work."
].join("\n\n");
var SURE = [
	0,
	.42,
	.74,
	.92
];
function meet({ job, can = [], years }) {
	const id = job ? findJob(job).id : "";
	if (!can.length) {
		if (!id) throw new Unknown("Say which job they have now, or which abilities they have. Both together is best.");
		return {
			...fromGuess(id, []),
			years: years ?? 5
		};
	}
	const have = {};
	const put = (a, s) => {
		if ((have[a]?.s ?? 0) < s) have[a] = {
			s,
			line: "",
			hit: ""
		};
	};
	for (const [a, w] of id ? MADE_OF[id] : []) if (w > 1) put(a, w === 3 ? .62 : .35);
	for (const x of can) {
		if (!ability[x.id]) throw new Unknown(`"${x.id}" is not on the list of abilities. Look it up in the list first.`);
		put(x.id, SURE[Math.min(3, Math.max(1, Math.round(x.level) || 1))]);
	}
	return {
		title: "",
		id,
		years: years ?? 0,
		have,
		lines: [],
		guess: false,
		english: true,
		added: []
	};
}
var basis = (me, who) => me.guess ? `This is a guess from the job alone: what ${jobOf(me.id).many} can usually do. Abilities from a real CV make it better.` : who.years === void 0 ? "Years of work were not given, so jobs that need experience, like security manager, were left out." : "";
function nextMoves(who) {
	const me = meet(who);
	const { near, best, brave } = movesOf(me).picks;
	const good = [
		["Closest match", near],
		["Growing fast", best],
		["Boldest jump", brave]
	].filter((x) => x[1] && x[1].have.length > 0);
	if (!good.length) return "Nothing here fits well enough to suggest. That says something about this list of 28 tech jobs, not about the person. More abilities may help, also ones from outside tech.";
	return [
		me.id && `Now: ${jobOf(me.id).one}, ${more(jobOf(me.id).net)} by 2032.`,
		...good.map(([label, f]) => {
			const j = jobOf(f.id);
			return `${label}: ${j.one} (${j.id})\n${list([
				`By 2032: ${more(j.net)}`,
				`They already do: ${names(f.have)}`,
				f.learn.length ? `New to them: ${names(f.learn)}` : "Nothing big is missing",
				`Learning on the side: ${span(f.months)}`,
				`Roadmap: ${roadmapAt(j.id)}`
			])}`;
		}),
		basis(me, who),
		sources(REPORT, OURS)
	].filter(Boolean).join("\n\n");
}
function plan(to, who) {
	const me = meet(who);
	const j = findJob(to);
	if (j.id === me.id) throw new Unknown("That is the job they have now. Pick another one.");
	const m = movesOf(me);
	const way = road(m, j.id);
	const [, name, why] = ROADMAPS[j.id];
	const fresh = way.filter((x) => !x.known);
	return [
		`From ${me.id ? jobOf(me.id).one : "here"} to ${j.one}. Learning on the side: ${span(m.by[j.id].months)}.`,
		`They already do: ${names(way.filter((x) => x.known).map((x) => x.id)) || "nothing on the list for this job yet"}.`,
		fresh.length ? `New to them, in a good order, each with a first thing to try:\n${fresh.map((x, i) => {
			const a = ability[x.id];
			const some = (me.have[x.id]?.s ?? 0) > .3 && (me.have[x.id]?.s ?? 0) < .5;
			return `${i + 1}. ${SHOWN.has(x.id) ? "Practise" : "Learn"}: ${a.name}${some ? " (they know a little)" : ""}. ${a.start}`;
		}).join("\n")}` : "Nothing big is missing. The next step is showing it.",
		`Then: offer to do one small piece of the job, at work or for a friend. 64 in 100 employers count past work among the best ways to judge someone, against 23 for a degree (report p. 89).`,
		`What to aim for: ${j.tip}`,
		`Roadmap: ${name}, ${roadmapAt(j.id)}${why ? ` (the closest one: ${why})` : ""}`,
		basis(me, who),
		sources(REPORT, OURS)
	].filter(Boolean).join("\n\n");
}
function place(said) {
	const q = said.trim().toLowerCase().slice(0, 80);
	const all = Object.values(PLACES);
	const same = {
		usa: "united states",
		us: "united states",
		uk: "united kingdom"
	}[q] ?? q;
	const p = all.find((x) => x.name.toLowerCase() === same) ?? all.find((x) => same.length > 3 && x.name.toLowerCase().includes(same));
	if (!p) throw new Unknown(`The report has no page on "${said.trim().slice(0, 80)}". Try the region it is in. The report covers: ${all.map((x) => x.name).join("; ")}.`);
	return [
		p.name,
		list([
			`${p.churn} in 100 jobs of any kind will be new or gone by 2032 (worldwide ${WORLD.churn})`,
			`${p.skills} in 100 of the skills people use will be different (worldwide ${WORLD.skills})`,
			`${p.hiring} in 100 employers expect more hiring in their field (worldwide ${WORLD.hiring})`,
			p.ai === null ? "No figure for AI jobs" : `AI and machine learning jobs: ${more(p.ai)} (worldwide ${more(WORLD.ai)})`,
			...p.jobs.filter((x) => !x[0].startsWith("AI and")).map(([name, here, world]) => `${name}: ${more(here)} (worldwide ${more(world)})`)
		]),
		`Report pages ${p.page} and ${p.page + 1}. These come from a smaller group of employers than the worldwide figures.`,
		sources(REPORT)
	].join("\n\n");
}
// src/agent/cli.ts
var HELP = `Wander Jobs: 28 tech jobs, where they are heading, and how to get from one to another.

  jobs                                  all 28 jobs and how much each grows or shrinks by 2032
  job <job>                             one job: growth, second opinions, tasks AI already does, roadmap
  compare <job> <job> ...               two or more jobs next to each other
  abilities                             the 70 abilities and their ids
  next [--job <job>] [--can <list>] [--years <n>]          up to three jobs to do next
  plan <job> [--job <job now>] [--can <list>] [--years <n>]  the way to one job
  place <country or region>             what employers there expect

A job is an id from "jobs" or a title like "frontend developer". Put quotes around names with spaces.
A list of abilities is ids with a level: --can sql:3,excel:2. Levels: 1 studied, 2 used at work, 3 a main part of the work.`;
var cans = (s) => s.split(",").filter(Boolean).map((x) => {
	const [id, level = "2"] = x.trim().split(":");
	if (!/^[123]$/.test(level)) throw new Unknown(`"${x}" needs a level from 1 to 3, like ${id}:2.`);
	return {
		id,
		level: +level
	};
});
function run(args) {
	const rest = [];
	const who = {};
	for (let i = 0; i < args.length; i++) {
		const a = args[i];
		if (!a.startsWith("--")) rest.push(a);
		else {
			const v = args[++i];
			if (v === void 0) throw new Unknown(`${a} needs a value.`);
			if (a === "--job") who.job = v;
			else if (a === "--can") who.can = cans(v);
			else if (a === "--years" && +v >= 0) who.years = +v;
			else throw new Unknown(`I don't know ${a} ${v}.\n\n${HELP}`);
		}
	}
	const [what, ...names] = rest;
	const one = names.join(" ");
	const need = () => {
		if (!one) throw new Unknown(`"${what}" needs a name.\n\n${HELP}`);
		return one;
	};
	if (what === "jobs") return listJobs();
	if (what === "job") return outlook(need());
	if (what === "compare") return compare(names);
	if (what === "abilities") return listAbilities();
	if (what === "next") return nextMoves(who);
	if (what === "plan") return plan(need(), who);
	if (what === "place") return place(need());
	return HELP;
}
export { ABILITIES, JOBS, SITE, Unknown, compare, findJob, listAbilities, listJobs, nextMoves, outlook, place, plan, run };

import { existsSync, realpathSync } from "node:fs"
import { fileURLToPath } from "node:url"
const started = process.argv[1]
if (started && existsSync(started) && realpathSync(started) === fileURLToPath(import.meta.url)) {
  try {
    console.log(run(process.argv.slice(2)))
  } catch (e) {
    if (!(e instanceof Unknown)) throw e
    console.error(e.message)
    process.exitCode = 1
  }
}
