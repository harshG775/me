/** Static resume content. Kept as data (not in the database) because it is a tailored, ATS-friendly variant of the portfolio. */
export const resumeData = {
    metadata: {
        title: "Harsh_WebDeveloper_Resume",
        description: "ATS-optimized resume of Harsh Gaur for Frontend / Full Stack Developer roles.",
    },
    name: "Harsh Gaur",
    title: "Frontend / Full Stack Developer - React.js | Next.js | MERN Stack",
    contact: {
        location: "Delhi, India",
        email: "hgaur491@gmail.com",
        phone: "+91 9310745921",
        github: "github.com/harshG775",
        linkedin: "linkedin.com/in/harshg775",
    },
    summary: `Frontend-focused Full Stack Developer with 2+ years of hands-on experience building scalable, high-performing SaaS and AI-powered platforms using Next.js, React.js, and the MERN stack. Skilled in UI development, performance optimization, and building accessible, maintainable interfaces. Also experienced in guiding and mentoring two frontend interns.`,
    experience: [
        {
            title: "Frontend Developer",
            company: "Prabhubhakti (Spiritual SaaS Platform)",
            location: "Gurugram",
            period: "Jun 2025 - Present",
            links: ["http://prabhubhakti.io", "http://prabhubhakti.com"],
            points: [
                "Built Prabhubhakti's landing and SaaS website using Next.js, Tailwind CSS, and Framer Motion, achieving 95+ SEO scores and a 40% increase in organic traffic.",
                "Contributed to a multi-tenant SaaS platform with domain/subdomain routing, wallet system, and Razorpay integration.",
                "Launched 2 astrologer storefronts (astrodrpc.com, divinetwinsoul.com) within 2 months, reducing onboarding time by 70%.",
                "Guided and supported two frontend interns to maintain code quality and consistency.",
            ],
        },

        {
            title: "Freelance Frontend Developer",
            company: "Kalpi Capital",
            location: "Freelance",
            period: "May 2025 - jun 2025",
            links: ["https://kalpicapital.com"],
            points: [
                "Delivered a full-featured, SEO-first landing page from scratch using Next.js, ShadCN, Tailwind CSS, and @next/third-parties.",
                "Boosted Lighthouse SEO score from 68 to 97 and significantly improved Core Web Vitals.",
            ],
        },
        {
            title: "Frontend Developer SDE",
            company: "Metis Eduventures Pvt. Ltd (Adda247)",
            location: "Gurugram",
            period: "Aug 2024 - Feb 2025",
            links: ["https://adda247.com"],
            points: [
                "Built and optimized 5+ AI chatbot features using React.js, Zustand, and OpenAI APIs, automating over 30% of repetitive customer support interactions.",
                "Improved initial page load speed by 25% by optimizing bundle size, implementing lazy loading, and tree-shaking.",
                "Participated in sprint planning, pull requests, and QA cycles in an Agile environment.",
            ],
        },
        {
            title: "Frontend Developer",
            company: "ItaxEasy",
            location: "Remote",
            period: "Oct 2023 - May 2024",
            links: ["https://itaxeasy.com"],
            points: [
                "Revamped UI of a legacy tax-filing platform using React.js and Tailwind CSS, reducing bounce rates by 22% and improving session time by 17%.",
                "Introduced route-based lazy loading, resulting in 18% faster time-to-interactive.",
            ],
        },
    ],
    projects: [
        {
            name: "SupportDesk - AI-Powered Customer Support Tool",
            stack: "React.js, Zustand, Flask, OpenAI API, WebSockets",
            links: ["https://supportdesk.adda247.com/"],
            points: [
                "Built an internal AI-assisted dashboard that eliminated the need for a third-party support tool, saving ₹2L+/year.",
                "Integrated real-time chat fallback logic and multi-step scripted bot responses via WebSocket channels.",
            ],
        },
        {
            name: "AiDoubtSolver - EdTech Voice Chatbot",
            stack: "React.js, SSE, Whisper API, Markdown",
            links: ["https://aidoubtsolverdev.adda247.com/?session_id=4956daa3-cb49-4eec-a337-a088d37b7cd0"],
            points: [
                "Developed a real-time AI chatbot that supports voice input/output via OpenAI Whisper and renders Markdown responses for clarity.",
                "Handled 150+ concurrent student sessions during internal testing with >99.9% uptime.",
            ],
        },
    ],
    skills: {
        frontend: [
            "React.js",
            "Next.js",
            "TypeScript",
            "JavaScript (ES6+)",
            "Zustand",
            "Redux",
            "Tailwind CSS",
            "ShadCN",
            "Framer Motion",
            "HTML5",
            "CSS3",
        ],
        backend: ["Node.js", "Express.js", "Flask", "REST APIs", "GraphQL", "WebSockets", "JWT"],
        databases: ["MongoDB", "PostgreSQL", "Prisma", "Redis"],
        tools: ["Git", "GitHub", "Vite", "Webpack", "Postman", "Docker (basic)"],
        testing: ["vitest", "Jest", "React Testing Library"],
        integrations: ["Razorpay", "OpenAI", "Whisper", "@next/third-parties"],
        architecture: ["Multi-Tenant SaaS", "SSR", "CSR", "Domain Routing", "Wallet Systems"],
    },
    education: [
        {
            degree: "Master of Computer Applications",
            institution: "Indra Gandhi National Open University (IGNOU)",
            date: "2025 - present",
        },
        {
            degree: "Bachelor of Arts - English Honours",
            institution: "Prof. Rajendra Singh University",
            date: "2020 - 2023",
        },
    ],
    certifications: ["Web Development Certification - MyCodeLearning (2023)"],
};
