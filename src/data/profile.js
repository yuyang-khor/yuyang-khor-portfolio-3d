export const profileData = {
  meta: {
    name: "Khor Yu Yang",
    monogram: "KYY",
    headline: "Year 1 Undergraduate @ SUTD · Incoming CSD Pillar",
    statusBadge: "SUTD Year 1 (CSD Track) · Open to AI & Software Opportunities",
    tagline:
      "Building intelligent data products, predictive machine learning pipelines, and interactive full-stack web experiences.",
    location: "Singapore",
    email: "yuyangkhor89@gmail.com",
    formScriptUrl:
      "https://script.google.com/macros/s/AKfycbxX93sJEPCVjUH2MqAY48tjRHITuzFNxsqLXT5sKq5KAWSI51WwTudMDjmTdwz9rIJ7KQ/exec",
  },

  roles: [
    "Applied AI & Machine Learning",
    "Computer Science & Design @ SUTD",
    "Full-Stack & REST API Engineering",
    "Data Analytics & Predictive Modelling",
  ],

  socials: {
    linkedin: "https://www.linkedin.com/in/khor-yu-yang-006067212/",
    github: "https://github.com/yuyang-khor",
    instagram: "https://www.instagram.com/yxyxngg/",
    email: "mailto:yuyangkhor89@gmail.com",
  },

  heroStats: [
    {
      value: "SUTD '30",
      label: "Year 1 Undergraduate · Incoming CSD Pillar ('26–'30)",
    },
    {
      value: "Ex-Oracle Intern",
      label: "Apps Solution Engineer · Oracle SG ('23–'24)",
    },
    {
      value: "SportSG FYP '23",
      label: "Final Year Project w/ Sport Singapore (2023)",
    },
    {
      value: "4× Certified",
      label: "OCI AI · Azure AI · Tableau · AI Ethics",
    },
  ],

  about: {
    paragraphs: [
      "I am a Year 1 Undergraduate at the Singapore University of Technology and Design (SUTD), preparing to specialize in the Computer Science and Design (CSD) pillar in Year 2. Prior to university, I graduated from Singapore Polytechnic with a Diploma in Applied AI & Analytics, building a strong technical foundation across machine learning, data engineering, and full-stack software development.",
      "Across industry and client engagements—previously as an Apps Solution Engineer Intern at Oracle Singapore and as a lead AI developer on a commended Final Year Project with Sport Singapore—I enjoy turning complex, messy data into intuitive applications and executive-ready decision systems.",
      "Having completed my full-time National Service as a 3rd Sergeant (3SG) Transport Specialist in the Singapore Armed Forces, I bring junior commander leadership, operational discipline, and calm adaptability into collaborative engineering teams.",
    ],

    portraits: [
      {
        src: "./images/me.jpg",
        alt: "Portrait of Khor Yu Yang",
        caption: "Khor Yu Yang — Year 1 Undergraduate at SUTD (Incoming CSD Pillar)",
      },
      {
        src: "./images/me2.jpg",
        alt: "Khor Yu Yang overlooking the reservoir waterfront in Singapore",
        caption: "Exploring architecture, design systems, and applied AI in Singapore",
      },
      {
        src: "./images/me3.jpg",
        alt: "Khor Yu Yang driving for a layup in an ActiveSG 3x3 basketball tournament",
        caption: "Competing on court during an ActiveSG 3x3 basketball competition",
      },
    ],

    skills: [
      {
        category: "AI & Machine Learning",
        subtitle: "Predictive Modelling, Deep & Reinforcement Learning",
        description:
          "End-to-end feature engineering, supervised classification and regression pipelines, model evaluation, and deploying predictive ML tools in Python.",
        iconImage: "./images/dl.jpg",
        tags: [
          "Python",
          "scikit-learn",
          "XGBoost",
          "Deep Learning",
          "Reinforcement Learning",
          "Pandas & NumPy",
        ],
      },
      {
        category: "Data Analytics & BI",
        subtitle: "Executive Storyboards & Enterprise Data Warehousing",
        description:
          "Cleaning complex multi-source datasets, designing custom behavioral KPIs, and crafting interactive visual analytics dashboards for stakeholders.",
        iconImage: "./images/da.jpg",
        tags: [
          "Tableau Desktop",
          "Oracle Fusion Analytics Warehouse",
          "Oracle CX Unity",
          "SQL",
          "KPI Engineering",
          "Data Storytelling",
        ],
      },
      {
        category: "Full-Stack & API Engineering",
        subtitle: "Enterprise Integrations & Interactive Web Applications",
        description:
          "Connecting cloud data platforms to responsive web interfaces through RESTful APIs, JavaScript data transformation layers, and modern frontend tooling.",
        iconImage: "./images/web.png",
        tags: [
          "JavaScript (ES6+)",
          "REST APIs",
          "Oracle Visual Builder",
          "HTML5 & CSS3",
          "Three.js & Vite",
          "Git & GitHub Actions",
        ],
      },
    ],

    education: [
      {
        period: "2026 – 2030 (Expected)",
        degree: "Bachelor of Engineering — Computer Science and Design (CSD) Track",
        institution: "Singapore University of Technology and Design (SUTD)",
        logo: "./images/sutd_mark.svg",
        description:
          "Currently a Year 1 Freshmore undergraduate at SUTD, planning to enter the Computer Science and Design (CSD) pillar in Year 2 to focus on software systems, artificial intelligence, and human-centered design.",
        current: true,
      },
      {
        period: "Apr 2021 – Apr 2024",
        degree: "Diploma in Applied AI & Analytics",
        institution: "Singapore Polytechnic · School of Computing",
        logo: "./images/sp_logo.jpg",
        description:
          "Specialized in machine learning, deep and reinforcement learning, data engineering, visual analytics with Tableau, and full-stack web & database development.",
        current: false,
      },
      {
        period: "Jan 2017 – Sep 2020",
        degree: "GCE 'O' Level Certificate",
        institution: "Hua Yi Secondary School",
        logo: "./images/hyss_mark.svg",
        description:
          "Built strong quantitative foundations in mathematics and sciences alongside team sports and student leadership activities.",
        current: false,
      },
    ],

    passions: [
      {
        title: "Competitive Basketball",
        description:
          "Weekends on the court with friends and competing in multiple ActiveSG 3x3 and 5v5 tournaments—sharpening court vision, communication under pressure, and relentless teamwork.",
        image: "./images/me3.jpg",
      },
      {
        title: "Applied AI Prototyping & Music",
        description:
          "Experimenting with Python ML apps, interactive data visualizations, and creative web interfaces—fuelled by K-pop playlists (especially BLACKPINK) and specialty tea.",
        image: "./images/python.png",
      },
    ],
  },

  experience: [
    {
      id: "oracle-singapore",
      role: "Apps Solution Engineer Intern",
      company: "Oracle Singapore",
      period: "Sep 2023 – Feb 2024",
      location: "Singapore",
      badge: "Enterprise Cloud & AI Presales",
      summary:
        "Engineered an interactive Customer 360 presales solution for Oracle Singapore's Solution Engineering team, unifying live enterprise customer intelligence into a single executive demo interface.",
      highlights: [
        "Architected and built a unified Customer Service 360 presales demo consolidating customer profiles, subscribed services, historical service tickets, and AI-driven product recommendations into one view.",
        "Integrated Oracle CX Unity customer intelligence with Oracle Visual Builder via REST APIs for real-time enterprise data retrieval.",
        "Authored custom JavaScript transformation layers to parse nested REST API payloads into clean, interactive tables tailored for live client demonstrations.",
        "Collaborated with presales solution engineers and regional leaders while earning the Oracle Cloud Infrastructure 2023 AI Certified Foundations Associate credential.",
      ],
      techTags: [
        "Oracle CX Unity",
        "Oracle Visual Builder",
        "REST APIs",
        "JavaScript",
        "Oracle Fusion Analytics",
        "Solution Engineering",
      ],
      gallery: [
        {
          src: "./images/oracle_1.jpeg",
          alt: "Khor Yu Yang at the Oracle Singapore office with staff badge beneath the red Oracle sign",
          caption: "At Oracle Singapore headquarters during my Apps Solution Engineer internship",
        },
        {
          src: "./images/oracle_2.jpeg",
          alt: "Group photo of Oracle Singapore Solution Engineering leaders, mentors, and interns",
          caption: "With mentors, presales leaders, and fellow interns in the Oracle Singapore team",
        },
        {
          src: "./images/oracle_3.jpeg",
          alt: "Khor Yu Yang receiving official internship completion recognition at Oracle Singapore",
          caption: "Receiving my internship completion recognition alongside leadership at Oracle Singapore",
        },
        {
          src: "./images/oracle_4.jpeg",
          alt: "Oracle Singapore CX and Solution Engineering team posing together under the Oracle logo",
          caption: "Celebrating project milestones with the wider Oracle Singapore Solution Engineering community",
        },
        {
          src: "./images/oracle_5.jpeg",
          alt: "Oracle Singapore team gathering wearing Oracle Red Bull Racing jerseys",
          caption: "Team gathering with Oracle Singapore directors, mentors, and intern cohort",
        },
      ],
    },
    {
      id: "saf-3sg",
      role: "3rd Sergeant (3SG), Transport Specialist",
      company: "Singapore Armed Forces (SAF)",
      period: "Oct 2024 – 2026 · Completed NS",
      location: "Singapore",
      badge: "Completed NS (ORD)",
      summary:
        "Completed full-time National Service as a 3rd Sergeant junior commander in the SAF Transport vocation, leading operational logistics missions with strict safety governance and team discipline.",
      highlights: [
        "Graduated from Specialist Cadet School (SCS) as a 3rd Sergeant (3SG) Transport Specialist after completing Basic Military Training at Pulau Tekong.",
        "Coordinated mission-critical transport operations, vehicle fleet readiness, and safety protocols across high-tempo training exercises.",
        "Developed resilient junior commander leadership, clear operational communication, and rapid adaptability under dynamic field conditions.",
      ],
      techTags: [
        "Junior Commander Leadership",
        "Operational Logistics",
        "Safety Governance",
        "Team Coordination",
      ],
      gallery: [],
    },
    {
      id: "chicha-san-chen",
      role: "Tea Barista (Part-Time)",
      company: "CHICHA San Chen",
      period: "Feb 2021 – Aug 2023",
      location: "Singapore",
      badge: "Part-Time · 2.5 Years",
      summary:
        "Delivered consistent precision craft and fast-paced customer service across peak retail operations while pursuing a full-time polytechnic diploma in Applied AI & Analytics.",
      highlights: [
        "Maintained bespoke tea-brewing quality standards and rapid order throughput during high-volume weekend and peak shifts.",
        "Balanced 2.5 years of part-time retail teamwork alongside academic coursework, certifications, and competitive basketball.",
      ],
      techTags: ["Customer Experience", "High-Volume Operations", "Time Management", "Teamwork"],
      gallery: [],
    },
  ],

  featuredProject: {
    eyebrow: "Featured AI & Analytics Case Study",
    title: "SPORTALYTICS — Youth Sport Analytics & Predictive AI Platform",
    subtitle: "Polytechnic Final Year Project in collaboration with Sport Singapore (SportSG)",
    client: "Sport Singapore (SportSG)",
    period: "Apr 2023 – Aug 2023",
    summary:
      "Partnered with Sport Singapore in a 4-member School of Computing team to analyze nationwide ActiveSG Academies & Clubs youth participation data and deliver both interactive Tableau storyboards and a standalone Python predictive AI application.",
    challenge:
      "Sport Singapore needed deeper behavioral visibility into youth enrollment across Academies and Clubs programmes—cleaning fragmented historical program records and identifying what drives long-term youth retention versus drop-off.",
    solution:
      "Engineered custom Python data-cleaning pipelines and four core behavioral KPIs (Retention, Progression, Conversion, Transfer), visualized demographic trends in Tableau storyboards, and trained scikit-learn & XGBoost models packaged into a no-code Python forecasting application for SportSG staff.",
    impact:
      "Enabled non-technical SportSG programme planners to classify at-risk members and forecast future programme participation from configurable parameters, earning an official Letter of Commendation from the Deputy Director of Sport Singapore's Sport Development Group.",
    metrics: ["Retention", "Progression", "Conversion", "Transfer"],
    techTags: [
      "Python",
      "scikit-learn",
      "XGBoost",
      "Tableau",
      "Predictive ML",
      "Data Engineering",
    ],
    testimonial: {
      quote:
        "Yu Yang demonstrated strong Python programming skills during this time when the group was working on the project with us. His ability to clean and correct our program dataset and use the dataset to provide insightful analysis using charts and graphs in Python was phenomenal. He also developed an AI machine learning model that predicts the number of participants that will join our program in the future... I believe that Yu Yang has provided a great deal of value to the company with the project he has done.",
      author: "Joey Teo",
      role: "Deputy Director, Sport Development Group",
      organization: "Sport Singapore",
      date: "31 August 2023",
      pdfUrl: "./images/test_fyp.pdf",
    },
    media: {
      poster: {
        src: "./images/fyp_poster.jpg",
        title: "SPORTALYTICS Research & Solution Poster",
        caption:
          "End-to-end summary of objectives, Tableau storyboards, ML pipeline, and Python forecasting app",
      },
      photos: [
        {
          src: "./images/fyp_grppic.jpg",
          title: "SportSG Client Handover",
          caption:
            "Farewell photo with our Sport Singapore client stakeholders at project completion",
        },
        {
          src: "./images/fyp_grppic2.jpg",
          title: "Project Team @ SportSG",
          caption: "Team showcase at Sport Singapore headquarters",
        },
      ],
      video: {
        src: "./images/fyp-video.mp4",
        title: "Interactive Solution Walkthrough",
        caption:
          "Demo of Tableau analytics storyboards and the Python participant prediction app",
      },
    },
  },

  certifications: [
    {
      id: "oci-ai-foundations",
      title: "Oracle Cloud Infrastructure 2023 AI Certified Foundations Associate",
      issuer: "Oracle University",
      year: "Oct 2023",
      description:
        "Validated foundational expertise in Artificial Intelligence, Machine Learning, Deep Learning workflows, and generative AI services on Oracle Cloud Infrastructure (OCI).",
      credentialType: "image",
      credentialUrl: "./images/OCI_AI.jpg",
      tags: ["Oracle Cloud (OCI)", "Machine Learning", "Deep Learning", "Cloud AI"],
    },
    {
      id: "azure-ai-fundamentals",
      title: "Microsoft Certified: Azure AI Fundamentals",
      issuer: "Microsoft",
      year: "2023",
      description:
        "Demonstrated practical knowledge of core machine learning, computer vision, natural language processing, and conversational AI workloads on Microsoft Azure.",
      credentialType: "external",
      credentialUrl: "https://www.credly.com/badges/3b5662c2-ddff-42e3-9037-29bef27b488f",
      tags: ["Microsoft Azure", "AI-900", "Computer Vision", "NLP"],
    },
    {
      id: "tableau-desktop-specialist",
      title: "Tableau Desktop Specialist",
      issuer: "Tableau",
      year: "Dec 2022",
      description:
        "Lifetime credential recognizing proficiency in data preparation, visual analytics best practices, calculated fields, and interactive executive dashboarding in Tableau Desktop.",
      credentialType: "image",
      credentialUrl: "./images/tableau_cert.jpg",
      tags: ["Tableau Desktop", "Visual Analytics", "BI Dashboards", "Data Storytelling"],
    },
    {
      id: "ai-ethics-governance",
      title: "AI Ethics & Governance Certification",
      issuer: "Singapore Computer Society (SCS) · IMDA & SP",
      year: "Sep 2023",
      description:
        "Associate-level certification in the AI Ethics & Governance Body of Knowledge (BoK), covering model transparency, fairness, accountability, and responsible AI deployment.",
      credentialType: "image",
      credentialUrl: "./images/AIEG.jpg",
      tags: ["Responsible AI", "AI Governance", "SCS & IMDA", "Model Fairness"],
    },
  ],

  leadership: {
    title: "National Service Leadership Journey",
    subtitle:
      "Completed Full-Time National Service as a 3rd Sergeant (3SG) Junior Commander in the SAF",
    status: "Completed (ORD)",
    summary:
      "Serving two years in the Singapore Armed Forces forged disciplined execution, calm decision-making, and people-first leadership—qualities I now carry forward into engineering teams at SUTD and beyond.",
    milestones: [
      {
        id: "bmt-pop",
        title: "Basic Military Training — Pass Out Parade (POP)",
        date: "7 Dec 2024",
        badge: "Enlisted 2 Oct 2024 · BMTC Tekong",
        description:
          "Enlisted into Basic Military Training Centre at Pulau Tekong on 2 October 2024, completing field camp, route marches, and foundational soldiering before graduating at the Pass Out Parade on 7 December 2024.",
        images: [
          {
            src: "./images/bmt_solo.jpg",
            alt: "Khor Yu Yang at Basic Military Training Pass Out Parade on 7 December 2024",
            caption: "Pass Out Parade (POP) on 7 Dec 2024 after completing BMT at Pulau Tekong",
          },
          {
            src: "./images/bmt_grp.jpg",
            alt: "Platoon mates celebrating together at BMT Pass Out Parade",
            caption: "Celebrating BMT graduation alongside platoon mates on 7 Dec 2024",
          },
        ],
      },
      {
        id: "scgp-3sg",
        title: "Specialist Cadet Graduation Parade (SCGP)",
        date: "21 Aug 2025",
        badge: "3SG · SAF Transport Vocation",
        description:
          "Selected for commander training at Specialist Cadet School and graduated on 21 August 2025 as a 3rd Sergeant (3SG) in the SAF Transport vocation, entrusted with junior commander leadership and operational logistics safety.",
        images: [
          {
            src: "./images/scgp_solo.jpg",
            alt: "3SG Khor Yu Yang in SAF ceremonial No. 1 uniform at SCGP on 21 August 2025",
            caption: "Graduating in ceremonial No. 1 uniform as a 3rd Sergeant (3SG) on 21 Aug 2025",
          },
          {
            src: "./images/scgp_grp.jpg",
            alt: "Newly graduated 3rd Sergeants posing together in No. 1 uniform at SCGP",
            caption: "With fellow Specialist Cadet graduates at SCGP on 21 Aug 2025",
          },
        ],
      },
      {
        id: "ord-sutd",
        title: "Completed Full-Time National Service (ORD) → SUTD",
        date: "2026",
        badge: "Completed NS · Matriculated @ SUTD",
        description:
          "Completed full-time National Service obligations (ORD) as a 3SG Transport Specialist and matriculated as a Year 1 Undergraduate at Singapore University of Technology and Design (SUTD), on track for the Computer Science and Design (CSD) pillar.",
        images: [],
      },
    ],
  },
};
