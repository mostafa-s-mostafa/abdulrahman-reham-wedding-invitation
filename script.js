// Cairo event time (UTC+2).
const weddingDate = new Date("2027-01-15T17:30:00+02:00");

const opening = document.getElementById("opening");
const envelope = document.getElementById("envelope");
const openButton = document.getElementById("open-invitation");
const invitation = document.getElementById("invitation");
const invitationAudio = document.getElementById("invitation-audio");
const musicToggle = document.getElementById("music-toggle");

function setMusicState(isPlaying) {
  musicToggle.classList.toggle("is-playing", isPlaying);
  musicToggle.setAttribute("aria-pressed", String(isPlaying));
  musicToggle.setAttribute("aria-label", isPlaying ? "Pause invitation music" : "Play invitation music");
  musicToggle.title = isPlaying ? "Pause invitation music" : "Play invitation music";
}

function openInvitation() {
  if (opening.classList.contains("is-opening") || envelope.classList.contains("opened")) return;
  envelope.classList.add("opened");
  // Start the song only after the visitor taps, which also satisfies browser autoplay rules.
  invitationAudio.play().then(() => setMusicState(true)).catch(() => setMusicState(false));
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const home = document.createComment("invitation position");
  invitation.before(home);
  document.body.style.overflow = "hidden";
  window.scrollTo(0, 0);
  const pageWidth = invitation.offsetWidth;
  const box = envelope.getBoundingClientRect();
  const scale = Math.min(box.width * .90 / pageWidth,
    box.height * .94 / invitation.querySelector(".countdown-section").offsetTop);
  const crop = box.height * .94 / scale;
  const insetX = (box.width - pageWidth * scale) / 2;
  const insetY = box.height * .03;
  const lift = Math.min(box.height * .46, Math.max(0, box.top - 12));

  function finish() {
    home.replaceWith(invitation);
    invitation.removeAttribute("style");
    invitation.style.opacity = "1";
    invitation.style.transform = "none";
    invitation.style.transition = "none";
    invitation.inert = false;
    invitation.setAttribute("aria-hidden", "false");
    opening.remove();
    document.body.style.overflow = "";
  }
  if (reducedMotion) { finish(); return; }

  // Move the actual page between the envelope backing and its four folds.
  envelope.append(invitation);
  Object.assign(invitation.style, {
    position: "absolute", left: insetX + "px", top: insetY + "px",
    margin: "0", width: pageWidth + "px", height: crop + "px", minHeight: "0",
    transformOrigin: "top left", transform: "scale(" + scale + ")",
    transition: "none", opacity: "1", zIndex: "1", pointerEvents: "none",
    textAlign: "initial", fontFamily: "var(--sans)", fontWeight: "300"
  });
  const rise = invitation.animate([
    { transform: "scale(" + scale + ")" },
    { transform: "translateY(" + (-lift) + "px) scale(" + scale + ")" }
  ], { delay: 650, duration: 1150, easing: "ease-in-out", fill: "forwards" });

  rise.finished.then(() => {
    const start = invitation.getBoundingClientRect();
    rise.cancel();
    home.after(invitation);
    invitation.removeAttribute("style");
    Object.assign(invitation.style, {
      opacity: "1", transition: "none", transform: "none",
      transformOrigin: "top left", zIndex: "11"
    });
    const end = invitation.getBoundingClientRect();
    const from = "translate(" + (start.left-end.left) + "px," +
      (start.top-end.top) + "px) scale(" + start.width/end.width + ")";
    opening.animate([{opacity:1},{opacity:0}], {duration:900,fill:"forwards"});
    const expand = invitation.animate([
      { transform: from, clipPath: "inset(0 0 " + Math.max(0,end.height-crop) + "px 0)" },
      { transform: "none", clipPath: "inset(0)" }
    ], { duration: 1050, easing: "cubic-bezier(.35,0,.18,1)" });
    expand.finished.then(finish);
  });
}

envelope.addEventListener("click", openInvitation);
openButton.addEventListener("click", openInvitation);

musicToggle.addEventListener("click", () => {
  if (invitationAudio.paused) {
    invitationAudio.play().then(() => setMusicState(true)).catch(() => setMusicState(false));
  } else {
    invitationAudio.pause();
    setMusicState(false);
  }
});

invitationAudio.addEventListener("pause", () => setMusicState(false));
invitationAudio.addEventListener("play", () => setMusicState(true));
invitationAudio.addEventListener("error", () => {
  musicToggle.disabled = true;
  musicToggle.title = "Invitation music could not be loaded";
  musicToggle.setAttribute("aria-label", "Invitation music could not be loaded");
});

const twoDigits = (value) => String(value).padStart(2, "0");
const countdownFields = {
  days: document.getElementById("days"),
  hours: document.getElementById("hours"),
  minutes: document.getElementById("minutes"),
  seconds: document.getElementById("seconds"),
};
const countdownFinished = document.getElementById("countdown-finished");

function updateCountdown() {
  const remaining = Math.max(0, weddingDate.getTime() - Date.now());
  const totalSeconds = Math.floor(remaining / 1000);
  countdownFields.days.textContent = twoDigits(Math.floor(totalSeconds / 86400));
  countdownFields.hours.textContent = twoDigits(Math.floor((totalSeconds % 86400) / 3600));
  countdownFields.minutes.textContent = twoDigits(Math.floor((totalSeconds % 3600) / 60));
  countdownFields.seconds.textContent = twoDigits(totalSeconds % 60);
  countdownFinished.hidden = remaining > 0;
}

updateCountdown();
window.setInterval(updateCountdown, 1000);

const shareButton = document.getElementById("share-invite");
const shareStatus = document.getElementById("share-status");
shareButton.addEventListener("click", async () => {
  const shareData = {
    title: "Abd Elrahman & Reham — Wedding Invitation",
    text: "Join us as we celebrate the wedding of Abd Elrahman and Reham on January 15, 2027, from 5:30 PM to 7:00 PM at Al-Mosheer Mosque, Al-Eman Hall, New Cairo.",
    url: window.location.href,
  };

  try {
    if (navigator.share) {
      await navigator.share(shareData);
      shareStatus.textContent = "Invitation shared. Thank you!";
    } else if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(`${shareData.text}\n${shareData.url}`);
      shareStatus.textContent = "Invitation link copied.";
    } else {
      shareStatus.textContent = "Copy this page link to share the invitation.";
    }
  } catch (error) {
    if (error.name !== "AbortError") shareStatus.textContent = "Unable to share right now. Please copy the page link.";
  }
});

