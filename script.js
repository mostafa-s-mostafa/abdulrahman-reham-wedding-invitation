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
  // The top opens first, followed by both sides and the bottom. Then reveal the page.
  window.setTimeout(() => {
    opening.classList.add("is-opening");
    opening.inert = true;
    invitation.inert = false;
    invitation.setAttribute("aria-hidden", "false");
    requestAnimationFrame(() => invitation.classList.add("is-visible"));
    window.setTimeout(() => opening.remove(), reducedMotion ? 30 : 700);
  }, reducedMotion ? 0 : 1850);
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
