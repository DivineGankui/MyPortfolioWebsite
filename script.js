const DG_EMAIL_PUBLIC_KEY = "-z2M4WgpboMUqBJKb";

// Scroll Progress Bar
const scrollProgress = document.getElementById("scrollProgress");

function updateScrollProgress() {
    const scrollTop = window.scrollY;
    const scrollHeight =
        document.documentElement.scrollHeight - window.innerHeight;

    const progress = scrollHeight > 0
        ? scrollTop / scrollHeight
        : 0;

    scrollProgress.style.transform = `scaleX(${progress})`;
}

window.addEventListener("scroll", updateScrollProgress, {
    passive: true
});

window.addEventListener("resize", updateScrollProgress);

updateScrollProgress();


/* =========================================================
   DOM READY
========================================================= */

document.addEventListener("DOMContentLoaded", function () {

    /* =====================================================
       CHANGING ROLE TEXT
    ===================================================== */

    const words = document.querySelectorAll(".change-text .word");

    let currentWordIndex = 0;

    if (words.length > 0) {

        /* -----------------------------------------------
           Split every word into individual letters
        ------------------------------------------------ */

        words.forEach((word) => {

            const text = word.textContent.trim();

            word.textContent = "";

            [...text].forEach((letter) => {

                const span = document.createElement("span");

                span.classList.add("letter");

                span.textContent =
                    letter === " "
                        ? "\u00A0"
                        : letter;

                word.appendChild(span);
            });
        });


        /* -----------------------------------------------
           Prepare all words
        ------------------------------------------------ */

        words.forEach((word, index) => {

            word.style.opacity =
                index === 0 ? "1" : "0";

            word.style.visibility =
                index === 0 ? "visible" : "hidden";

            word.querySelectorAll(".letter").forEach((letter) => {

                letter.className = "letter";

                if (index !== 0) {
                    letter.classList.add("behind");
                }

            });
        });


        /* -----------------------------------------------
           Change role
        ------------------------------------------------ */

        function changeRoleText() {

            const currentWord =
                words[currentWordIndex];

            const nextWord =
                words[
                    (currentWordIndex + 1) % words.length
                ];


            /* CURRENT WORD OUT */

            const currentLetters =
                currentWord.querySelectorAll(".letter");

            currentLetters.forEach((letter, index) => {

                setTimeout(() => {

                    letter.className = "letter out";

                }, index * 60);

            });


            /* NEXT WORD */

            nextWord.style.opacity = "1";
            nextWord.style.visibility = "visible";


            const nextLetters =
                nextWord.querySelectorAll(".letter");


            nextLetters.forEach((letter, index) => {

                letter.className = "letter behind";

                setTimeout(() => {

                    letter.className = "letter in";

                }, 350 + index * 60);

            });


            /* Hide old word after animation */

            setTimeout(() => {

                currentWord.style.opacity = "0";
                currentWord.style.visibility = "hidden";

                currentLetters.forEach((letter) => {

                    letter.className = "letter behind";

                });

            }, 800);


            /* Move to next word */

            currentWordIndex =
                (currentWordIndex + 1) % words.length;
        }


        /* Start changing roles */

        setTimeout(() => {

            changeRoleText();

            setInterval(changeRoleText, 4000);

        }, 2500);

    }



    /* =====================================================
       TYPING NAME EFFECT
    ===================================================== */

    const typingName =
        document.getElementById("typing-name");

    const nameText =
        "Divine Kojo Gankui";

    let nameIndex = 0;
    let deleting = false;
    let pauseAfterTyping = false;


    function typeName() {

        if (!typingName) {
            return;
        }


        /* -----------------------------------------------
           TYPING
        ------------------------------------------------ */

        if (!deleting) {

            typingName.textContent =
                nameText.substring(0, nameIndex + 1);

            nameIndex++;


            /* Full name reached */

            if (nameIndex >= nameText.length) {

                nameIndex = nameText.length;

                if (!pauseAfterTyping) {

                    pauseAfterTyping = true;

                    setTimeout(() => {

                        deleting = true;
                        pauseAfterTyping = false;

                        typeName();

                    }, 1500);

                }

                return;
            }


            setTimeout(typeName, 120);

        }


        /* -----------------------------------------------
           DELETING
        ------------------------------------------------ */

        else {

            typingName.textContent =
                nameText.substring(0, nameIndex - 1);

            nameIndex--;


            /* Name completely deleted */

            if (nameIndex <= 0) {

                nameIndex = 0;

                deleting = false;

                setTimeout(typeName, 400);

                return;
            }


            setTimeout(typeName, 80);
        }
    }


    /* Start name animation */

    if (typingName) {
        typeName();
    }



    /* =====================================================
       MOBILE MENU
    ===================================================== */
       const menuIcon =
        document.getElementById("menu-icon") ||
        document.querySelector(".menu-icon");


    /*
       We search for the navigation by CLASS first.

       Your HTML should have:

       <ul class="navlist">
    */

    const navList =
        document.querySelector(".navlist") ||
        document.getElementById("navlist");


    /* -----------------------------------------------
       Check that both elements exist
    ------------------------------------------------ */

    if (menuIcon && navList) {

        console.log("Mobile menu connected successfully.");


        /* -------------------------------------------
           Open / Close menu
        ------------------------------------------- */

        menuIcon.addEventListener("click", function (event) {

            event.preventDefault();
            event.stopPropagation();


            navList.classList.toggle("active");


            const isOpen =
                navList.classList.contains("active");


            /* Change icon */

            if (isOpen) {

                menuIcon.innerHTML =
                    '<i class="fa-solid fa-xmark"></i>';

                menuIcon.setAttribute(
                    "aria-expanded",
                    "true"
                );

                menuIcon.setAttribute(
                    "aria-label",
                    "Close menu"
                );

            } else {

                menuIcon.innerHTML =
                    '<i class="fa-solid fa-bars"></i>';

                menuIcon.setAttribute(
                    "aria-expanded",
                    "false"
                );

                menuIcon.setAttribute(
                    "aria-label",
                    "Open menu"
                );
            }

        });


        /* -------------------------------------------
           Close menu when navigation link is clicked
        ------------------------------------------- */

        const navLinks =
            navList.querySelectorAll("a");


        navLinks.forEach((link) => {

            link.addEventListener("click", function () {

                navList.classList.remove("active");


                menuIcon.innerHTML =
                    '<i class="fa-solid fa-bars"></i>';


                menuIcon.setAttribute(
                    "aria-expanded",
                    "false"
                );

                menuIcon.setAttribute(
                    "aria-label",
                    "Open menu"
                );

            });

        });


        /* -------------------------------------------
           Close menu when clicking outside
        ------------------------------------------- */

        document.addEventListener("click", function (event) {

            const clickedInsideMenu =
                navList.contains(event.target);

            const clickedIcon =
                menuIcon.contains(event.target);


            if (
                !clickedInsideMenu &&
                !clickedIcon
            ) {

                navList.classList.remove("active");


                menuIcon.innerHTML =
                    '<i class="fa-solid fa-bars"></i>';


                menuIcon.setAttribute(
                    "aria-expanded",
                    "false"
                );

            }

        });


        /* -------------------------------------------
           Close menu when screen becomes desktop size
        ------------------------------------------- */

        window.addEventListener("resize", function () {

            if (window.innerWidth > 768) {

                navList.classList.remove("active");


                menuIcon.innerHTML =
                    '<i class="fa-solid fa-bars"></i>';


                menuIcon.setAttribute(
                    "aria-expanded",
                    "false"
                );

            }

        });

    } else {

        console.error(
            "Mobile menu error: .menu-icon or .navlist was not found."
        );

    }


/* =====================================================
   CIRCLE SKILLS
===================================================== */

const circles = document.querySelectorAll(".circle");

circles.forEach((circle) => {

    const dots =
        parseInt(circle.getAttribute("data-dots")) || 0;

    const percentage =
        parseInt(circle.getAttribute("data-percent")) || 0;

    if (dots <= 0) {
        return;
    }

    const marked =
        Math.floor(dots * percentage / 100);

    const rotation =
        360 / dots;

    let pointsHTML = "";

    /* Create dots */

    for (let i = 0; i < dots; i++) {

        pointsHTML += `
            <div
                class="points"
                style="--i:${i}; --rot:${rotation}deg;"
            ></div>
        `;
    }

    circle.innerHTML = pointsHTML;

    const points =
        circle.querySelectorAll(".points");


    /* =================================================
       ANIMATE DOTS ACCORDING TO PERCENTAGE
    ================================================= */

    points.forEach((point, index) => {

        if (index < marked) {

            setTimeout(() => {

                point.classList.add("marked");

            }, index * 30);

        }

    });

});    /* =====================================================
       EMAILJS
    ===================================================== */

    if (
        typeof emailjs !== "undefined"
    ) {

        emailjs.init({
            publicKey: DG_EMAIL_PUBLIC_KEY
        });


        const contactForm =
            document.getElementById("contact-form");


        if (contactForm && !document.getElementById("dg-form-title")) {

            contactForm.addEventListener(
                "submit",
                function (event) {

                    /* ---------------------------------
                       STOP PAGE REFRESH
                    --------------------------------- */

                    event.preventDefault();
                    event.stopPropagation();


                    /* ---------------------------------
                       BUTTON
                    --------------------------------- */

                    const button =
                        contactForm.querySelector(
                            ".send-message-btn"
                        );


                    if (!button) {

                        console.error(
                            "Send button not found."
                        );

                        return;
                    }


                    /* ---------------------------------
                       Prevent multiple submissions
                    --------------------------------- */

                    if (button.disabled) {
                        return;
                    }


                    /* ---------------------------------
                       Sending state
                    --------------------------------- */

                    button.disabled = true;

                    button.textContent =
                        "Sending...";


                    /* ---------------------------------
                       SEND EMAIL
                    --------------------------------- */

                    emailjs.sendForm(
                        "service_xe8s6dd",
                        "template_b8neoeq",
                        contactForm
                    )


                    /* ---------------------------------
                       SUCCESS
                    --------------------------------- */

                    .then(function (response) {

                        console.log(
                            "Email sent successfully:",
                            response.status,
                            response.text
                        );


                        button.textContent =
                            "✓ Message Sent Successfully!";


                        /* Clear form */

                        contactForm.reset();


                        /* Restore button */

                        setTimeout(function () {

                            button.textContent =
                                "Send Message";

                            button.disabled = false;

                        }, 3000);

                    })


                    /* ---------------------------------
                       ERROR
                    --------------------------------- */

                    .catch(function (error) {

                        console.error(
                            "EmailJS Error:",
                            error
                        );


                        button.textContent =
                            "Failed to Send";


                        setTimeout(function () {

                            button.textContent =
                                "Send Message";

                            button.disabled = false;

                        }, 3000);

                    });

                }
            );

        }

    } else {
        console.error(
            "EmailJS library was not loaded."
        );

    }

});


/* =====================================================
   POP-IN ON SCROLL
===================================================== */

const popElements = document.querySelectorAll(".pop-in");

const popObserver = new IntersectionObserver(
    (entries) => {

        entries.forEach((entry) => {

            if (entry.isIntersecting) {

                entry.target.classList.add("show");

            } else {

                entry.target.classList.remove("show");

            }

        });

    },
    {
        threshold: 0.15
    }
);


popElements.forEach((element) => {
    popObserver.observe(element);
});

// Smart Back to Top Button
const backToTop = document.getElementById("backToTop");

window.addEventListener("scroll", () => {
    if (window.scrollY > 400) {
        backToTop.classList.add("show");
    } else {
        backToTop.classList.remove("show");
    }
}, { passive: true });

// Scroll smoothly to the top
backToTop.addEventListener("click", () => {
    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
});




/* =========================================
   DIVINE GANKUI - PORTFOLIO AI ASSISTANT
========================================= */

document.addEventListener("DOMContentLoaded", () => {

    // =====================================
    // 1. SELECT HTML ELEMENTS
    // =====================================

    const chatToggle = document.getElementById("aiChatToggle");
    const chatWindow = document.getElementById("aiChatWindow");
    const chatClose = document.getElementById("aiChatClose");
    const chatClear = document.getElementById("aiChatClear");

    const chatForm = document.getElementById("aiChatForm");
    const chatInput = document.getElementById("aiChatInput");
    const chatMessages = document.getElementById("aiChatMessages");

    const chatSend = document.getElementById("aiChatSend");
    const typingIndicator = document.getElementById("aiTyping");
    const suggestions = document.getElementById("aiSuggestions");

    // Stop if chatbot HTML is missing
    if (
        !chatToggle ||
        !chatWindow ||
        !chatClose ||
        !chatClear ||
        !chatForm ||
        !chatInput ||
        !chatMessages ||
        !chatSend ||
        !typingIndicator
    ) {
        console.warn("Portfolio chatbot HTML elements were not found.");
        return;
    }

    // =====================================
    // 2. CHAT CONFIGURATION
    // =====================================

    const API_URL = "/api/portfolio-chat";

    const STORAGE_KEY = "divinePortfolioChatHistory";

    let conversationHistory = [];

    let isSending = false;

    // =====================================
    // 3. PREDEFINED KNOWLEDGE BASE
    // =====================================

    const knowledgeBase = [

        {
            keywords: [
                "who are you",
                "who is divine",
                "about divine",
                "tell me about divine",
                "who is divine gankui"
            ],

            answer: `
                Divine Kojo Gankui is a software developer and
                graphic designer passionate about building
                digital solutions and creating meaningful
                visual experiences.

                He works across web development, application
                development, graphic design and emerging
                technologies.
            `
        },

        {
            keywords: [
                "programming languages",
                "coding languages",
                "technical skills",
                "what languages",
                "what technologies",
                "your skills"
            ],

            answer: `
                Divine works with technologies including:

                HTML, CSS, JavaScript, PHP, Python, Java,
                MySQL, Bootstrap and Django.

                He also works with design tools such as
                Adobe Photoshop, Adobe Illustrator and Figma.
            `
        },

        {
            keywords: [
                "services",
                "what do you offer",
                "what services",
                "your services",
                "what can you do"
            ],

            answer: `
                Divine offers several digital services:

                • Website Development
                • Mobile App Development
                • Graphic Design
                • AI and Robotics Solutions
                • Desktop Application Development
                • IT Services

                Visit the Services section of this portfolio
                to learn more.
            `
        },

        {
            keywords: [
                "graphic design",
                "graphic designer",
                "design services",
                "design work"
            ],

            answer: `
                Divine provides graphic design services,
                including branding, promotional designs,
                social media graphics and other visual
                communication materials.
            `
        },

        {
            keywords: [
                "web development",
                "website development",
                "websites",
                "web developer"
            ],

            answer: `
                Divine develops websites using technologies
                such as HTML, CSS, JavaScript, Bootstrap,
                PHP, Python and Django.

                His work focuses on functionality,
                responsiveness and user experience.
            `
        },

        {
            keywords: [
                "projects",
                "portfolio projects",
                "your projects",
                "what have you built",
                "applications developed"
            ],

            answer: `
                Divine has worked on projects involving
                website development, restaurant ordering
                systems, digital platforms and application
                development.

                Explore the project sections of this
                portfolio to see his work.
            `
        },

        {
            keywords: [
                "awards",
                "achievements",
                "recognition",
                "awards won"
            ],

            answer: `
                Divine has received recognition including
                Graphic Designer of the Year and Innovative
                Student of the Year at Koforidua Technical
                University.

                He has also served as a Ghana Tertiary
                Awards Ambassador.
            `
        },

        {
            keywords: [
                "hire you",
                "hire divine",
                "work with you",
                "collaborate",
                "need a developer",
                "need a designer"
            ],

            answer: `
                Thank you for considering Divine!

                You can reach out through the Contact
                section of this portfolio to discuss your
                project, requirements and collaboration.
            `
        },

        {
            keywords: [
                "contact",
                "email",
                "reach you",
                "get in touch",
                "phone number"
            ],

            answer: `
                You can contact Divine through the Contact
                section of this website.

                Send a message describing your enquiry
                or project requirements.
            `
        },

        {
            keywords: [
                "cv",
                "resume",
                "curriculum vitae"
            ],

            answer: `
                You can check the portfolio for Divine's
                professional background and skills.

                If a CV download option is available on
                the website, you can download it there.
            `
        },

        {
            keywords: [
                "thank you",
                "thanks",
                "thank"
            ],

            answer: `
                You're very welcome! I'm happy to help.
                Is there anything else you'd like to know
                about Divine?
            `
        },

        {
            keywords: [
                "hello",
                "hi",
                "hey",
                "good morning",
                "good afternoon",
                "good evening"
            ],

            answer: `
                Hello! 👋 Welcome to Divine Gankui's portfolio.
                What would you like to know about his work?
            `
        }

    ];

    // =====================================
    // 4. SAVE AND RESTORE CHAT HISTORY
    // =====================================

    function saveHistory() {
        try {
            sessionStorage.setItem(
                STORAGE_KEY,
                JSON.stringify(conversationHistory)
            );
        } catch (error) {
            console.warn("Could not save chat history.", error);
        }
    }

    function loadHistory() {
        try {
            const saved = sessionStorage.getItem(STORAGE_KEY);

            if (saved) {
                const parsed = JSON.parse(saved);

                if (Array.isArray(parsed)) {
                    conversationHistory = parsed
                        .filter(item =>
                            item &&
                            ["user", "assistant"].includes(item.role) &&
                            typeof item.content === "string"
                        )
                        .slice(-8);
                }
            }
        } catch (error) {
            conversationHistory = [];
        }
    }

    loadHistory();

    // =====================================
    // 5. CHAT WINDOW CONTROLS
    // =====================================

    function openChat() {
        chatWindow.classList.add("active");

        chatToggle.setAttribute("aria-expanded", "true");

        setTimeout(() => {
            chatInput.focus();
        }, 200);
    }

    function closeChat() {
        chatWindow.classList.remove("active");

        chatToggle.setAttribute("aria-expanded", "false");
    }

    chatToggle.addEventListener("click", () => {
        if (chatWindow.classList.contains("active")) {
            closeChat();
        } else {
            openChat();
        }
    });

    chatClose.addEventListener("click", closeChat);

    // =====================================
    // 6. DISPLAY CHAT MESSAGES
    // =====================================

    function addMessage(message, sender) {

        const messageWrapper = document.createElement("div");

        messageWrapper.className =
            sender === "user"
                ? "user-message"
                : "ai-message assistant-message";

        if (sender === "assistant") {

            const avatar = document.createElement("div");

            avatar.className = "message-avatar";

            const icon = document.createElement("i");

            icon.className = "fas fa-robot";

            avatar.appendChild(icon);

            messageWrapper.appendChild(avatar);
        }

        const content = document.createElement("div");

        content.className = "message-content";

        // Use textContent to prevent HTML/script injection.
        // Convert newlines into separate paragraphs.
        message.split("\n").forEach(line => {

            const paragraph = document.createElement("p");

            paragraph.textContent = line;

            content.appendChild(paragraph);

        });

        messageWrapper.appendChild(content);

        chatMessages.appendChild(messageWrapper);

        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    // =====================================
    // 7. TYPING INDICATOR
    // =====================================

    function showTyping() {
        typingIndicator.classList.add("active");
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    function hideTyping() {
        typingIndicator.classList.remove("active");
    }

    // =====================================
    // 8. PREDEFINED RESPONSE SYSTEM
    // =====================================

    function getPredefinedResponse(message) {

        const question = message
            .toLowerCase()
            .replace(/[^\w\s]/g, " ")
            .replace(/\s+/g, " ")
            .trim();

        // Prefer longer keyword matches to avoid
        // generic greetings matching complex questions.
        const matches = knowledgeBase
            .flatMap(item =>
                item.keywords.map(keyword => ({
                    keyword,
                    answer: item.answer
                }))
            )
            .filter(item =>
                question.includes(item.keyword)
            )
            .sort((a, b) =>
                b.keyword.length - a.keyword.length
            );

        return matches.length ? matches[0].answer.trim() : null;
    }

    // =====================================
    // 9. AI BACKEND CONNECTION
    // =====================================

    async function getAIResponse(message) {

        const response = await fetch(API_URL, {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({

                message: message,

                // The current question is already in the message field.
                history: conversationHistory.slice(0, -1).slice(-8)

            })

        });

        if (response.status === 429) {
            const error = new Error("Please wait before sending another question.");
            error.status = 429;
            throw error;
        }

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.error || "AI service unavailable."
            );
        }

        if (!data.reply) {
            throw new Error("The assistant returned an empty response.");
        }

        return data.reply;
    }

    // =====================================
    // 10. SEND MESSAGE
    // =====================================

    async function sendMessage(message) {

        message = message.trim();

        if (!message || isSending) return;

        isSending = true;

        chatSend.disabled = true;
        chatInput.disabled = true;

        if (suggestions) {
            suggestions.style.display = "none";
        }

        addMessage(message, "user");

        const previousHistory = [...conversationHistory];

        conversationHistory.push({
            role: "user",
            content: message
        });

        showTyping();

        try {

            // Check predefined knowledge first.
            const predefinedAnswer =
                getPredefinedResponse(message);

            let answer;

            if (predefinedAnswer) {

                // Instant JavaScript response.
                answer = predefinedAnswer;

            } else {

                // Use AI for other questions.
                answer = await getAIResponse(message);

            }

            hideTyping();

            addMessage(answer, "assistant");

            conversationHistory.push({
                role: "assistant",
                content: answer
            });

            conversationHistory =
                conversationHistory.slice(-8);

            saveHistory();

        } catch (error) {

            console.error("Portfolio assistant:", error);

            hideTyping();

            addMessage(
                error.status === 429
                    ? "Please wait a minute before asking another question."
                    : "I'm having trouble connecting to my AI service right now. Please try again shortly, or use the Contact section to reach Divine.",
                "assistant"
            );

            // Keep the previous successful history.
            conversationHistory = previousHistory;

        } finally {

            isSending = false;

            chatSend.disabled = false;
            chatInput.disabled = false;

            chatInput.focus();

        }
    }

    // =====================================
    // 11. FORM SUBMISSION
    // =====================================

    chatForm.addEventListener("submit", async event => {

        event.preventDefault();

        const message = chatInput.value;

        if (!message.trim()) return;

        chatInput.value = "";

        await sendMessage(message);

    });

    // =====================================
    // 12. SUGGESTED QUESTIONS
    // =====================================

    if (suggestions) {

        suggestions.addEventListener("click", async event => {

            const button = event.target.closest(".suggestion-btn");

            if (!button || isSending) return;

            const question = button.dataset.question;

            if (question) {
                await sendMessage(question);
            }

        });

    }

    // =====================================
    // 13. CLEAR CONVERSATION
    // =====================================

    chatClear.addEventListener("click", () => {

        conversationHistory = [];

        sessionStorage.removeItem(STORAGE_KEY);

        chatMessages.innerHTML = "";

        const welcomeMessage = document.createElement("div");

        welcomeMessage.className =
            "ai-message assistant-message";

        welcomeMessage.innerHTML = `
            <div class="message-avatar">
                <i class="fas fa-robot"></i>
            </div>
            <div class="message-content">
                <p>Hello again! 👋</p>
                <p>I'm ready to answer your questions about Divine's skills, projects and services.</p>
            </div>
        `;

        chatMessages.appendChild(welcomeMessage);

        if (suggestions) {
            suggestions.style.display = "flex";
            chatMessages.appendChild(suggestions);
        }

        hideTyping();

        chatInput.value = "";

        chatInput.focus();

    });

    // =====================================
    // 14. ESCAPE KEY TO CLOSE CHAT
    // =====================================

    document.addEventListener("keydown", event => {

        if (
            event.key === "Escape" &&
            chatWindow.classList.contains("active")
        ) {
            closeChat();
        }

    });

    // =====================================
    // 15. RESTORE PREVIOUS CONVERSATION
    // =====================================

    if (conversationHistory.length > 0) {

        conversationHistory.forEach(item => {
            addMessage(item.content, item.role);
        });

        if (suggestions) {
            suggestions.style.display = "none";
        }

    }

    console.log("Divine's Portfolio Assistant initialized.");

});


/* =========================================================
   CHRISTMAS TOY TRAIN SCROLL ANIMATION
   DIVINE KOJO GANKUI PORTFOLIO
========================================================= */

;(() => {

    /* =====================================================
       01. ANIMATION SETTINGS
    ===================================================== */

    const motion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    );

    if (
        motion.matches ||
        document.getElementById("dg-toy-train")
    ) return;


    /* =====================================================
       02. CREATE CHRISTMAS TRAIN CONTAINER
    ===================================================== */

    const toy = document.createElement("div");

    toy.id = "dg-toy-train";

    toy.setAttribute("aria-hidden", "true");

    toy.style.cssText = `
        position: fixed;
        left: 8px;
        bottom: calc(5px + env(safe-area-inset-bottom, 0px));

        width: clamp(104px, 17vw, 168px);

        z-index: 1900;

        pointer-events: none;
        user-select: none;

        opacity: 0;

        transition: opacity 0.28s ease;

        filter: drop-shadow(0 3px 3px #0006);
    `;


    /* =====================================================
       03. TRAIN WHEELS
    ===================================================== */

    const wheels = [
        [17, 10],
        [62, 10],
        [104, 14],
        [145, 10],
        [173, 10]
    ];

    const wheelArt = wheels.map(([x, r]) => `

        <g transform="translate(${x} ${96-r}) scale(${r/10})">

            <circle
                r="10"
                fill="#191d26"
                stroke="#f6bd60"
                stroke-width="1.6"
            />

            <circle
                r="7.5"
                fill="#a41027"
            />

            <g class="dg-spokes">

                <path
                    d="M-7 0H7M0 -7V7M-5 -5L5 5M5 -5L-5 5"
                    stroke="#ffce74"
                    stroke-width="1.6"
                />

                <circle
                    cx="5"
                    r="2"
                    fill="#fff4d5"
                />

            </g>

            <circle
                r="2.7"
                fill="#ffc55c"
            />

        </g>

    `).join("");


    /* =====================================================
       04. CHRISTMAS TRAIN SVG DESIGN
    ===================================================== */

    toy.innerHTML = `

        <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 200 100"
            style="display:block; width:100%; height:auto;"
            focusable="false"
        >

            <!-- CHRISTMAS COLOUR GRADIENTS -->

            <defs>

                <linearGradient id="dg-cranberry" x2="0" y2="1">

                    <stop stop-color="#ff6150"/>
                    <stop offset=".5" stop-color="#df2034"/>
                    <stop offset="1" stop-color="#870c22"/>

                </linearGradient>

                <linearGradient id="dg-pine" x2="0" y2="1">

                    <stop stop-color="#29ac80"/>
                    <stop offset="1" stop-color="#07503f"/>

                </linearGradient>

            </defs>


            <!-- TRAIN SHADOW -->

            <path
                d="M5 97H195"
                stroke="#fff0bc"
                stroke-opacity=".28"
                stroke-width="2"
            />


            <!-- TRAIN CONNECTOR -->

            <path
                d="M60 76H93"
                stroke="#deb060"
                stroke-width="5"
            />


            <!-- CHRISTMAS TREE -->

            <path
                d="M23 21L11 41H16L6 54H12L2 68H44L34 54H40L30 41H35Z"
                fill="url(#dg-pine)"
            />


            <!-- CHRISTMAS STAR -->

            <path
                d="M23 12L26 18L33 19L28 24L29 30L23 27L17 30L18 24L13 19L20 18Z"
                fill="#ffdc72"
            />


            <!-- TREE DECORATIONS -->

            <path
                d="M13 42Q24 51 35 44M8 55Q21 66 37 55"
                fill="none"
                stroke="#ffdc72"
                stroke-width="2"
            />

            <circle cx="22" cy="38" r="2.6" fill="#ff523b"/>
            <circle cx="17" cy="53" r="2.6" fill="#ff523b"/>


            <!-- GOLD CHRISTMAS GIFT -->

            <rect
                x="44"
                y="39"
                width="28"
                height="30"
                rx="2"
                fill="#ffbd47"
            />

            <path
                d="M58 39C41 34 49 22 58 39C67 22 75 34 58 39V68M43 46H73"
                fill="none"
                stroke="#de2137"
                stroke-width="4"
            />


            <!-- RED CHRISTMAS GIFT -->

            <rect
                x="29"
                y="49"
                width="22"
                height="20"
                rx="2"
                fill="#e52340"
            />

            <path
                d="M40 49V68M28 54H52"
                stroke="#fff2bc"
                stroke-width="3"
            />


            <!-- GIFT CARRIAGE -->

            <rect
                x="3"
                y="67"
                width="73"
                height="13"
                rx="3"
                fill="url(#dg-cranberry)"
            />

            <path
                d="M3 68H76M5 78H74"
                stroke="#ffc661"
                stroke-width="2"
            />


            <!-- TRAIN CABIN -->

            <rect
                x="84"
                y="32"
                width="45"
                height="47"
                rx="4"
                fill="url(#dg-cranberry)"
            />

            <rect
                x="90"
                y="37"
                width="32"
                height="28"
                rx="5"
                fill="#152b33"
                stroke="#ffcd77"
                stroke-width="2"
            />


            <!-- TRAIN ROOF -->

            <path
                d="M80 34Q78 24 89 24H123Q134 24 133 34Z"
                fill="url(#dg-pine)"
                stroke="#ffce7d"
                stroke-width="2"
            />

            <path
                d="M83 28Q85 23 93 24H123Q129 24 130 28"
                stroke="#fff9e8"
                stroke-width="4"
                fill="none"
                stroke-linecap="round"
            />


            <!-- SANTA CLAUS -->

            <circle cx="108" cy="53" r="10" fill="#fff5e2"/>

            <ellipse
                cx="110"
                cy="50"
                rx="8"
                ry="5"
                fill="#efad78"
            />

            <circle cx="113" cy="50" r="1.35" fill="#452127"/>

            <path
                d="M98 46Q105 31 117 46"
                fill="#f32439"
            />

            <path
                d="M98 46H117"
                stroke="white"
                stroke-width="3"
                stroke-linecap="round"
            />

            <circle cx="98" cy="42" r="3" fill="white"/>


            <!-- TRAIN BELL -->

            <path
                d="M139 40V46M132 50Q139 31 146 50Z"
                stroke="#ffcf70"
                stroke-width="3"
                fill="#fbb343"
            />


            <!-- TRAIN CHIMNEY -->

            <path
                d="M158 52V40L153 30H175L170 40V52Z"
                fill="#c92331"
                stroke="#ffbd57"
                stroke-width="2"
            />

            <rect
                x="151"
                y="27"
                width="26"
                height="6"
                rx="2"
                fill="#ffce7d"
            />


            <!-- TRAIN ENGINE -->

            <rect
                x="126"
                y="49"
                width="55"
                height="25"
                rx="9"
                fill="url(#dg-pine)"
                stroke="#fac571"
                stroke-width="2"
            />

            <path
                d="M136 49V74M168 49V74"
                stroke="#ffda88"
                stroke-width="4"
            />


            <!-- TRAIN HEADLIGHT -->

            <circle
                cx="182"
                cy="61"
                r="7"
                fill="#fff9ca"
                stroke="#e5a343"
                stroke-width="3"
            />


            <!-- TRAIN FRONT -->

            <path
                d="M86 71H184L198 89H187L180 81H86Z"
                fill="url(#dg-cranberry)"
            />

            <path
                d="M84 72H185"
                stroke="#ffc057"
                stroke-width="3"
            />


            <!-- ROTATING WHEELS -->

            ${wheelArt}


            <!-- ANIMATED SMOKE -->

            <g fill="#fff8e6">

                <circle class="dg-puff"/>
                <circle class="dg-puff"/>
                <circle class="dg-puff"/>

            </g>

        </svg>

    `;


    /* =====================================================
       05. ADD TRAIN TO THE WEBSITE
    ===================================================== */

    document.body.append(toy);

    const spokes = toy.querySelectorAll(".dg-spokes");

    const puffs = toy.querySelectorAll(".dg-puff");


    /* =====================================================
       06. SCROLL ANIMATION SETTINGS
    ===================================================== */

    let frame = 0;

    let hideTimer;

    let lastY = window.scrollY;


    function drawChristmasTrain() {

        frame = 0;

        const y = window.scrollY;

        if (motion.matches || y === lastY) return;

        lastY = y;

        const scrollElement =
            document.scrollingElement ||
            document.documentElement;

        const height =
            scrollElement.scrollHeight - window.innerHeight;

        if (height <= 0) return;


        /* CALCULATE SCROLL PROGRESS */

        const progress = Math.max(
            0,
            Math.min(1, y / height)
        );

        const width = toy.getBoundingClientRect().width;


        /* ================================================
           KEEP CHATBOT AND BACK-TO-TOP BUTTON CLEAR
        ================================================ */

        const reservedSpace =
            window.innerWidth <= 600 ? 92 : 112;

        const room =
            document.documentElement.clientWidth -
            width -
            reservedSpace;

        if (room <= 0) return;


        /* ================================================
           TRAIN MOVEMENT
        ================================================ */

        const x = progress * room;

        const distance = x * 200 / width;

        toy.style.transform =
            `translate3d(${x}px, 0, 0)`;


        /* ================================================
           ROTATING WHEELS ANIMATION
        ================================================ */

        spokes.forEach((wheel, i) => {

            const degrees =
                distance / wheels[i][1] *
                180 / Math.PI;

            wheel.setAttribute(
                "transform",
                `rotate(${degrees})`
            );

        });


        /* ================================================
           CHIMNEY SMOKE ANIMATION
        ================================================ */

        puffs.forEach((puff, i) => {

            const t = (distance / 90 + i / 3) % 1;

            puff.setAttribute(
                "cx",
                164 - 24 * t * t
            );

            puff.setAttribute(
                "cy",
                23 - 17 * t
            );

            puff.setAttribute(
                "r",
                2 + 5 * t
            );

            puff.setAttribute(
                "opacity",
                0.9 * (1 - t)
            );

        });


        /* ================================================
           SHOW TRAIN WHILE SCROLLING
        ================================================ */

        toy.style.opacity = "1";

        clearTimeout(hideTimer);


        /* ================================================
           HIDE TRAIN WHEN SCROLLING STOPS
        ================================================ */

        hideTimer = setTimeout(() => {

            toy.style.opacity = "0";

        }, 900);

    }


    /* =====================================================
       07. SCROLL EVENT LISTENER
    ===================================================== */

    window.addEventListener("scroll", () => {

        if (!frame && !motion.matches) {

            frame = requestAnimationFrame(
                drawChristmasTrain
            );

        }

    }, { passive: true });


    /* =====================================================
       08. MOBILE RESPONSIVENESS
    ===================================================== */

    let viewportWidth = window.innerWidth;

    window.addEventListener("resize", () => {

        if (viewportWidth !== window.innerWidth) {

            toy.style.opacity = "0";

        }

        viewportWidth = window.innerWidth;

    });


    /* =====================================================
       09. ACCESSIBILITY
    ===================================================== */

    motion.addEventListener("change", () => {

        toy.style.opacity = "0";

    });

})();

// =========================================================
// DG PORTFOLIO • ENQUIRIES, TESTIMONIALS AND STATISTICS
// =========================================================
function initPortfolioEnquiries() {
    const byId = id => document.getElementById(id);
    const form = byId("contact-form");
    if (!form || !byId("dg-form-title")) return;

    // 01. Only add reviews approved for publication.
    // Entry format: { quote: "...", name: "...", role: "..." },
    /* =========================================================
   APPROVED CLIENT TESTIMONIALS
========================================================= */

const approvedTestimonials = [

    // CLIENT 01
    {
        quote: "Paste the client's review here.",
        name: "Client's Full Name",
        role: "Company Name or Position"
    },

    // CLIENT 02
    {
        quote: "Paste the second client's review here.",
        name: "Client's Full Name",
        role: "Company Name or Position"
    }

];

    const review = byId("dg-review");
    const total = approvedTestimonials.length;
    let current = 0;
    function showReview(step) {
        current = (current + step + total) % total;
        const { quote, name, role } = approvedTestimonials[current];
        review.querySelector("blockquote").textContent = "“" + quote + "”";
        review.querySelector("figcaption").textContent = [name, role].filter(Boolean).join(" · ");
        byId("dg-position").textContent = (current + 1) + " / " + total;
    }
    if (total) {
        byId("dg-invite").hidden = true;
        review.hidden = false;
        byId("dg-review-controls").hidden = total < 2;
        byId("dg-prev").onclick = () => showReview(-1);
        byId("dg-next").onclick = () => showReview(1);
        showReview(0);
    }

    // 02. Count once when the numbers enter the viewport.
    const services = [...document.querySelectorAll("#services .service-box h3")];
    const wins = [...document.querySelectorAll("#awards .award-type")]
        .filter(el => el.textContent.trim().toUpperCase() === "AWARD WINNER");
    const facts = document.querySelector(".dg-facts");
    const numbers = [...facts.querySelectorAll("[data-dg-count]")];
    const totals = { services: services.length, awards: wins.length };
    const targets = numbers.map(el => totals[el.dataset.dgCount] ?? Number(el.textContent));
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    function paint(fraction) {
        numbers.forEach((el, i) => {
            el.textContent = String(Math.floor(targets[i] * fraction));
        });
    }
    paint(1);
    if ("IntersectionObserver" in window && !motion.matches) {
        paint(0);
        const observer = new IntersectionObserver(entries => {
            if (!entries.some(item => item.isIntersecting)) return;
            observer.disconnect();
            const start = performance.now();
            function count(now) {
                const fraction = motion.matches ? 1 : Math.max(0, Math.min(1, (now - start) / 1600));
                paint(fraction);
                if (fraction < 1) requestAnimationFrame(count);
            }
            requestAnimationFrame(count);
        }, { threshold: 0.25 });
        observer.observe(facts);
    }

    // 03. Reuse the existing service names and keep separate drafts.
    const service = byId("dg-service");
    for (const title of services) {
        const text = title.textContent.trim();
        service.add(new Option(text, text));
    }
    service.add(new Option("Other / not sure yet", "Other / not sure yet"));

    // Optional: use your public scheduling URL for live calendar bookings.
    // An empty URL keeps email requests and manual confirmation enabled.
    const bookingUrl = "";
    const modes = {
        message: ["Send a message", "Message", "How can I help?", "Send message", "Message sent. Thank you!"],
        quote: ["Request a quote", "Project brief", "What would you like me to create?", "Request a quote", "Quote request sent. I’ll reply by email."],
        meeting: ["Book a meeting", "Meeting topic", "What would you like to discuss?", "Request meeting", "Request sent. Please wait for email confirmation."],
        feedback: ["Share your experience", "Your review", "What did we work on and how did it go?", "Send review", "Thank you! Your review was sent privately."]
    };
    const message = byId("message");
    const submit = form.querySelector(".send-message-btn");
    const result = byId("dg-result");
    const heading = byId("dg-form-title");
    const buttons = [...form.querySelectorAll("[data-dg-mode]")];
    const panels = [...form.querySelectorAll(".dg-details")];
    const drafts = {};
    let mode = "message";
    let busy = false;

    function updateDates() {
        const today = new Date().toISOString().slice(0, 10);
        byId("dg-date").min = today;
        byId("dg-deadline").min = today;
    }

    function selectMode(next) {
        if (busy) return;
        drafts[mode] = message.value;
        mode = next;
        const [title, label, hint, action] = modes[mode];
        heading.textContent = title;
        form.querySelector('label[for="message"]').textContent = label;
        message.placeholder = hint;
        message.value = drafts[mode] || "";
        message.setCustomValidity("");
        submit.textContent = action;
        result.textContent = "";
        buttons.forEach(el => el.setAttribute("aria-pressed", String(el.dataset.dgMode === mode)));
        panels.forEach(panel => {
            panel.hidden = panel.disabled = panel.id !== "dg-" + mode;
        });
        updateDates();
    }

    selectMode("message");
    function openCalendar(next) {
        if (next !== "meeting" || !bookingUrl.startsWith("https://")) return false;
        window.location.assign(bookingUrl);
        return true;
    }
    buttons.forEach(button => button.onclick = () => {
        if (!openCalendar(button.dataset.dgMode)) selectMode(button.dataset.dgMode);
    });
    document.querySelectorAll("[data-dg-go]").forEach(link => {
        link.addEventListener("click", event => {
            event.preventDefault();
            if (busy || openCalendar(link.dataset.dgGo)) return;
            selectMode(link.dataset.dgGo);
            heading.focus({ preventScroll: true });
            form.scrollIntoView({ block: "start", behavior: motion.matches ? "instant" : "smooth" });
        });
    });

    // 04. The existing EmailJS template accepts name, email and message.
    const value = id => byId(id).value.trim();
    function compose() {
        const body = message.value.trim();
        switch (mode) {
            case "quote":
                return ["QUOTE REQUEST", "Service: " + service.value,
                    "Budget: " + (value("dg-budget") || "To discuss"),
                    "Deadline: " + (value("dg-deadline") || "Flexible"), "", body].join("\n");
            case "meeting":
                return ["MEETING REQUEST • Awaiting confirmation",
                    "Preferred date: " + value("dg-date"),
                    "Time: " + value("dg-time") + " GMT (Accra)", "", body].join("\n");
            case "feedback":
                return ["CLIENT REVIEW", "Business or role: " + (value("dg-credit") || "—"),
                    "Publication permission: " + (byId("dg-consent").checked ? "Yes" : "No, keep private"),
                    "", body].join("\n");
            default: return body;
        }
    }

    const date = byId("dg-date");
    const time = byId("dg-time");
    function validate() {
        updateDates();
        byId("name").setCustomValidity(value("name") ? "" : "Please enter your name.");
        message.setCustomValidity(message.value.trim() ? "" : "Please enter some details.");
        const requested = Date.parse(date.value + "T" + time.value + "Z");
        time.setCustomValidity(mode === "meeting" && requested <= Date.now()
            ? "Choose a future date and time in Ghana (GMT)." : "");
        return form.reportValidity();
    }

    const guard = createDGContactGuard();
    form.noValidate = true;
    submit.disabled = false;
    form.addEventListener("submit", async event => {
        event.preventDefault();
        if (busy || !validate()) return;
        const payload = { name: value("name"), email: value("email"), message: compose() };
        const warning = guard.check(payload);
        if (warning) {
            result.textContent = warning;
            return;
        }
        // Avoid changing the hidden fields created by the CAPTCHA service.
        const controls = [...form.querySelectorAll("button, input, textarea, select")]
            .filter(control => !control.closest("#dg-captcha") && !control.disabled);
        busy = true;
        controls.forEach(control => control.disabled = true);
        result.textContent = "";
        submit.textContent = "Sending…";
        try {
            await sendPortfolioEnquiry(payload);
            guard.sent();
            // Reset only submitted details. Leave other unsent drafts intact.
            message.value = "";
            drafts[mode] = "";
            const active = byId("dg-" + mode);
            if (active) active.querySelectorAll("input, select").forEach(field => {
                if (field.type === "checkbox") field.checked = false;
                else field.value = "";
            });
            byId("name").value = "";
            byId("email").value = "";
            result.textContent = modes[mode][4];
        } catch (error) {
            const code = error?.contactStatus ? " (EmailJS " + error.contactStatus + ")" : "";
            result.textContent = error.message + code +
                " Your draft is saved on this page. You can also email divinegankui743@gmail.com.";
        } finally {
            controls.forEach(control => control.disabled = false);
            submit.textContent = modes[mode][3];
            busy = false;
            // A verification token may have been consumed even on a failed send.
            guard.reset();
        }
    });
}

// =========================================================
// CONTACT DELIVERY • One request per click, no automatic retry
// =========================================================
async function sendPortfolioEnquiry(payload) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 20000);
    try {
        const response = await fetch("https://api.emailjs.com/api/v1.0/email/send", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            signal: controller.signal,
            body: JSON.stringify({
                user_id: DG_EMAIL_PUBLIC_KEY,
                service_id: "service_xe8s6dd",
                template_id: "template_b8neoeq",
                template_params: payload
            })
        });
        if (response.status === 200) return;

        // Only display fixed messages. Never print provider data, form contents or tokens.
        const detail = await response.text();
        const code = response.status;
        let reason = "EmailJS could not process this message.";
        if (/captcha/i.test(detail)) {
            reason = "EmailJS could not verify the CAPTCHA. Please complete it again.";
        } else if (code === 429) {
            reason = "Too many requests. Please wait a minute.";
        } else if (/quota|limit reached/i.test(detail)) {
            reason = "The email service has reached its sending limit.";
        } else if (/origin|referrer|allowlist/i.test(detail)) {
            reason = "EmailJS did not accept this website address.";
        } else if (/recipient|address is corrupted/i.test(detail)) {
            reason = "EmailJS could not use the recipient address.";
        } else if (code >= 500) {
            reason = "The email service returned a server error.";
        }
        throw Object.assign(new Error(reason), { contactStatus: code });
    } catch (error) {
        if (error?.contactStatus) throw error;
        const reason = controller.signal.aborted
            ? "No confirmation after 20 seconds."
            : "Could not confirm delivery. Check your connection or browser settings.";
        throw new Error(reason + " The message may still have arrived.");
    } finally {
        clearTimeout(timer);
    }
}

document.addEventListener("DOMContentLoaded", initPortfolioEnquiries);

// =========================================================
// DG CONTACT FORM • Spam checks shared by all four modes
// =========================================================
function createDGContactGuard() {
    const get = id => document.getElementById(id);
    const trap = get("dg-contact-extra");
    const area = get("dg-captcha");
    const mount = get("dg-captcha-widget");
    const status = get("dg-captcha-status");
    const retry = get("dg-captcha-retry");
    const key = area.dataset.sitekey.trim();
    const cooldownKey = "dgContactSentAt";
    let lastSent = 0;
    let widget = null;
    let token = "";
    let loading = false;
    let timer;
    let loader;
    let generation = 0;

    // A blank public key keeps the existing form usable during setup.
    // Enable v2 verification in EmailJS to enforce it on the server.
    function fail() {
        clearTimeout(timer);
        loading = false;
        token = "";
        status.textContent = "Verification is unavailable. Retry or use the email address above.";
        retry.hidden = false;
    }

    function reset() {
        token = "";
        if (widget === null) return;
        try {
            window.grecaptcha.reset(widget);
            status.textContent = "";
            retry.hidden = true;
        } catch {
            fail();
        }
    }

    function render() {
        if (widget !== null) return;
        clearTimeout(timer);
        loading = false;
        status.textContent = "";
        retry.hidden = true;
        try {
            widget = window.grecaptcha.render(mount, {
                sitekey: key,
                theme: "dark",
                size: area.clientWidth < 310 ? "compact" : "normal",
                callback: response => {
                    token = response;
                    status.textContent = "";
                    retry.hidden = true;
                },
                "expired-callback": () => {
                    token = "";
                    status.textContent = "Verification expired. Please check the box again.";
                },
                "error-callback": fail
            });
        } catch {
            fail();
        }
    }

    function load() {
        if (!key || loading || widget !== null) return;
        if (window.grecaptcha?.render) return render();
        loading = true;
        status.textContent = "Loading verification…";
        retry.hidden = true;
        loader?.remove();
        const attempt = ++generation;
        window.dgCaptchaReady = render;
        loader = document.createElement("script");
        loader.src = "https://www.google.com/recaptcha/api.js?onload=dgCaptchaReady&render=explicit";
        loader.async = true;
        loader.onerror = () => {
            if (attempt === generation && widget === null) fail();
        };
        timer = setTimeout(fail, 15000);
        document.head.append(loader);
    }

    if (key) {
        area.hidden = false;
        retry.onclick = () => widget === null ? load() : reset();
        // Load Google only as the visitor approaches the contact form.
        if ("IntersectionObserver" in window) {
            const nearForm = new IntersectionObserver(entries => {
                if (entries.some(entry => entry.isIntersecting)) {
                    nearForm.disconnect();
                    load();
                }
            }, { rootMargin: "450px" });
            nearForm.observe(area);
        } else {
            load();
        }
    }

    return {
        check(payload) {
            if (trap.value.trim()) return "Please leave the extra field empty or contact me by email.";
            let sentAt = lastSent;
            try {
                const saved = Number(sessionStorage.getItem(cooldownKey));
                if (saved > sentAt && saved <= Date.now()) sentAt = saved;
            } catch { /* Storage may be unavailable in private browsing. */ }
            const seconds = Math.ceil((sentAt + 30000 - Date.now()) / 1000);
            if (sentAt && seconds > 0 && seconds <= 30) {
                return "Please wait " + seconds + " seconds before sending another enquiry.";
            }
            if (!key) return "";
            if (!token || widget === null) {
                if (retry.hidden && widget === null) load();
                area.scrollIntoView({ block: "nearest" });
                return status.textContent || "Please complete the CAPTCHA before sending.";
            }
            payload["g-recaptcha-response"] = token;
            return "";
        },
        sent() {
            lastSent = Date.now();
            try { sessionStorage.setItem(cooldownKey, String(lastSent)); } catch { /* Use memory. */ }
        },
        reset
    };
}
