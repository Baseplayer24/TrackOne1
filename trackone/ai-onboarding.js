import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";

const supabase = createClient(
  "https://dzohrinrntccbvxtpfgn.supabase.co",
  "YOUR-ANON-KEY-HERE"
);

let onboardingStep = 0;

let userData = {
    name: "",
    email: localStorage.getItem("trackone-email") || "",
    role: "",
    athleteId: null
};

const chat = document.getElementById("chat");
const inputBox = document.getElementById("inputBox");

window.onload = async () => {
    const email = userData.email;

    if (!email) {
        return location.href = "login.html";
    }

    // Fetch existing user
    const { data: existing } = await supabase
        .from("users")
        .select("*")
        .eq("email", email)
        .maybeSingle();

    // If user already has a role, skip onboarding
    if (existing && existing.role !== "none") {
        localStorage.setItem("trackone-role", existing.role);

        if (existing.role === "athlete") return location.href = "athlete/athlete-home.html";
        if (existing.role === "parent") return location.href = "parent/parent-home.html";
        if (existing.role === "coach") return location.href = "coach/coach-home.html";
        if (existing.role === "pending-coach") return location.href = "pending-approval.html";
    }

    aiSend("Welcome to TrackOne — your all‑in‑one track & field operating system.");
    aiSend("Let’s get you set up.");
    setTimeout(showRoleSelection, 600);
};

function scrollToBottom() {
    chat.scrollTop = chat.scrollHeight;
}

function aiSend(text) {
    const div = document.createElement("div");
    div.className = "ai";
    div.innerText = text;
    chat.appendChild(div);
    scrollToBottom();
}

function userSend(text) {
    const div = document.createElement("div");
    div.className = "user";
    div.innerText = text;
    chat.appendChild(div);
    scrollToBottom();
}

function addQuick(text, callback) {
    const btn = document.createElement("button");
    btn.className = "quick";
    btn.innerText = text;
    btn.onclick = () => {
        removeQuick();
        userSend(text);
        callback(text);
    };
    chat.appendChild(btn);
    scrollToBottom();
}

function removeQuick() {
    document.querySelectorAll(".quick").forEach(b => b.remove());
}

document.getElementById("sendBtn").onclick = sendMessage;
inputBox.addEventListener("keydown", e => {
    if (e.key === "Enter") sendMessage();
});

function sendMessage() {
    const msg = inputBox.value.trim();
    if (!msg) return;
    userSend(msg);
    inputBox.value = "";
    handleMessage(msg);
}

function showRoleSelection() {
    onboardingStep = 1;
    aiSend("First, what is your role?");
    addQuick("Athlete", () => handleRole("athlete"));
    addQuick("Parent", () => handleRole("parent"));
    addQuick("Coach", () => handleRole("coach"));
}

function handleRole(role) {
    userData.role = role;

    if (role === "coach") {
        aiSend("What is your full name?");
        onboardingStep = 20;
        return;
    }

    if (role === "athlete") {
        aiSend("Great — what is your full name?");
        onboardingStep = 2;
        return;
    }

    if (role === "parent") {
        aiSend("What is your full name?");
        onboardingStep = 10;
        return;
    }
}

async function handleMessage(msg) {
    if (onboardingStep === 2) return handleAthleteName(msg);
    if (onboardingStep === 3) return handleAthleteGrade(msg);
    if (onboardingStep === 4) return handleAthleteGender(msg);
    if (onboardingStep === 5) return handleAthleteMainEvent(msg);
    if (onboardingStep === 6) return handleAthleteEventGroup(msg);

    if (onboardingStep === 10) return handleParentName(msg);
    if (onboardingStep === 11) return handleParentAthleteSearch(msg);

    if (onboardingStep === 20) return handleCoachName(msg);
}

/* -------------------------
   ATHLETE ONBOARDING
-------------------------- */

function handleAthleteName(name) {
    userData.name = name;
    aiSend("What grade are you in?");
    onboardingStep = 3;
}

function handleAthleteGrade(grade) {
    userData.grade = grade;
    aiSend("What is your gender?");
    addQuick("Male", () => handleAthleteGender("Male"));
    addQuick("Female", () => handleAthleteGender("Female"));
}

function handleAthleteGender(gender) {
    userData.gender = gender;
    aiSend("What is your main event?");
    onboardingStep = 5;
}

function handleAthleteMainEvent(event) {
    userData.mainEvent = event;
    aiSend("Which event group do you train with?");
    addQuick("Sprints", () => handleAthleteEventGroup("Sprints"));
    addQuick("Distance", () => handleAthleteEventGroup("Distance"));
    addQuick("Hurdles", () => handleAthleteEventGroup("Hurdles"));
    addQuick("Jumps", () => handleAthleteEventGroup("Jumps"));
    addQuick("Throws", () => handleAthleteEventGroup("Throws"));
}

async function handleAthleteEventGroup(group) {
    userData.group = group;

    await supabase
        .from("users")
        .update({
            name: userData.name,
            role: "athlete",
            grade: userData.grade,
            gender: userData.gender,
            mainEvent: userData.mainEvent,
            eventGroup: userData.group
        })
        .eq("email", userData.email);

    localStorage.setItem("trackone-role", "athlete");
    localStorage.setItem("trackone-onboarded-" + userData.email, "true");

    aiSend("You're all set! Welcome to TrackOne.");
    setTimeout(() => location.href = "athlete/athlete-home.html", 1200);
}

/* -------------------------
   PARENT ONBOARDING
-------------------------- */

function handleParentName(name) {
    userData.name = name;
    aiSend("What is your athlete's full name?");
    onboardingStep = 11;
}

async function handleParentAthleteSearch(name) {
    const { data: athletes } = await supabase
        .from("users")
        .select("*")
        .eq("role", "athlete");

    const matches = athletes.filter(a =>
        a.name.toLowerCase().includes(name.toLowerCase())
    );

    if (matches.length === 0) {
        aiSend("No athletes found. Try again.");
        return;
    }

    aiSend("Select your athlete:");
    matches.forEach(a =>
        addQuick(a.name, () => linkParentToAthlete(a))
    );
}

async function linkParentToAthlete(athlete) {
    // Update parent role + name
    await supabase
        .from("users")
        .update({
            name: userData.name,
            role: "parent"
        })
        .eq("email", userData.email);

    // Insert parent link
    const { data: parent } = await supabase
        .from("users")
        .select("id")
        .eq("email", userData.email)
        .single();

    await supabase.from("parent_links").insert({
        parent_id: parent.id,
        athlete_id: athlete.id
    });

    localStorage.setItem("trackone-role", "parent");
    localStorage.setItem("trackone-onboarded-" + userData.email, "true");

    aiSend("You're all set!");
    setTimeout(() => location.href = "parent/parent-home.html", 1200);
}

/* -------------------------
   COACH ONBOARDING
-------------------------- */

async function handleCoachName(name) {
    userData.name = name;

    await supabase
        .from("users")
        .update({
            name: userData.name,
            role: "pending-coach"
        })
        .eq("email", userData.email);

    localStorage.setItem("trackone-role", "pending-coach");
    localStorage.setItem("trackone-onboarded-" + userData.email, "true");

    aiSend("Your coach access request has been submitted.");
    setTimeout(() => location.href = "pending-approval.html", 1200);
}
