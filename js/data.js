// ✏️ EDIT: tech categories, projects and timeline.
// Add a tech name in a category; if it has no logo in ICONS it shows a letter badge.
var cats = [
  [
    "Cloud & infrastructure",
    "#ff9900",
    ["AWS", "Google Cloud", "Cloudflare", "VPC", "Load Balancing"],
  ],
  [
    "Containers & orchestration",
    "#2496ed",
    ["Docker", "Kubernetes", "Kubespray", "Nginx"],
  ],
  ["Automation & IaC", "#a66bff", ["Terraform", "Ansible", "Bash", "Git"]],
  ["CI/CD", "#2088ff", ["Jenkins", "GitHub Actions", "SonarQube", "Nexus"]],
  ["Observability", "#f46800", ["Prometheus", "Grafana"]],
  [
    "Data & backend",
    "#3dffa2",
    ["PostgreSQL", "Debezium", "Kafka", "Databricks", "Python", "FastAPI"],
  ],
];
var projs = [
  [
    "Kubernetes HA Lab",
    "Container orchestration",
    "Lab project",
    "☸",
    "#326ce5",
    "A Google Cloud learning environment provisioned with Terraform and prepared for Kubernetes high availability using Kubespray and Ansible.",
    ["Google Cloud", "Terraform", "Kubespray", "Ansible", "Kubernetes"],
  ],
  [
    "AWS DevOps Infrastructure",
    "Cloud infrastructure",
    "Lab project",
    "☁",
    "#ff9900",
    "An AWS mini-project exploring infrastructure as code, networking, EC2 workloads, load balancing and CI/CD tools.",
    ["AWS", "Terraform", "Jenkins", "SonarQube", "Nexus"],
  ],
  [
    "CDC Data Pipeline",
    "Data engineering",
    "Assignment",
    "⇄",
    "#ff3621",
    "A change-data-capture pipeline using PostgreSQL, Debezium, Kafka and Databricks to process database changes.",
    ["PostgreSQL", "Debezium", "Kafka", "Databricks"],
  ],
  [
    "Web Scraping API",
    "Backend engineering",
    "Assignment",
    "⚡",
    "#009688",
    "A FastAPI service that extracts page titles, links and news content, built with HTTPX, BeautifulSoup and Playwright.",
    ["Python", "FastAPI", "HTTPX", "Playwright"],
  ],
];
var tl = [
  [
    "#7c5cff",
    "Foundations",
    "Linux, Git, Bash and networking basics",
    "Built the habits of version control, scripting and working from the command line.",
  ],
  [
    "#00e0ff",
    "Cloud labs",
    "AWS and Google Cloud",
    "Provisioned networks, EC2 workloads and load balancers, then rebuilt them with Terraform.",
  ],
  [
    "#ff4fa3",
    "Orchestration",
    "Docker, Kubernetes, Kubespray",
    "Prepared a highly available Kubernetes lab and automated node setup with Ansible.",
  ],
  [
    "#ffb84d",
    "Delivery pipelines",
    "Jenkins, SonarQube, Nexus",
    "Connected code quality checks and artifact storage into CI/CD flows.",
  ],
  [
    "#3dffa2",
    "Now",
    "Observability and data pipelines",
    "Learning Prometheus and Grafana, and streaming database changes with Kafka.",
  ],
];

// ✏️ EDIT: your certificates. Put images in assets/certs/ (jpg/png).
// image: certificate picture (optional) · link: verify URL (optional) · icon: tech name from icons.js
var certs = [
  {
    title: "Full Stack Web Development",
    issuer: "ISTAD",
    date: "Sep 16, 2026",
    id: "",
    link: "",
    image: "assets/certs/cert1.jpg",
    color: "#7c5cff",
    icon: "ISTAD",
  },
  {
    title: "C++ Programming",
    issuer: "CSTAD",
    date: "Sep 27, 2024",
    id: "",
    link: "",
    image: "assets/certs/cert2.jpg",
    color: "#00e0ff",
    icon: "CSTAD",
  },
  {
    title: "Web Development Fundamental",
    issuer: "ISTAD",
    date: "Mar 22, 2025",
    id: "",
    link: "",
    image: "assets/certs/cert3.jpg",
    color: "#ff4fa3",
    icon: "ISTAD",
  },
];
