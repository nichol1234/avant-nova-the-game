/* ============================================================
   AVANT NOVA — complete game engine (paced / full-sentence typing)
   ============================================================ */

const PACING = {
    typewriterMs: 48,
    dialogueGapMin: 70,
    dialogueGapMax: 120,
    chapterBreathMs: 140,
    promptDelayMs: 180,
    outcomeDelayMs: 180,
    fanIntervalMs: 1000,
    fanReplyStaggerMs: 110,
    badgeThrottleMs: 120,
    charsPerKey: 1,
    transitionMs: 220,
    countdownMs: 14000,
    panicThresholdMs: 6000,
    criticalThresholdMs: 3000
};

const GameState = {
    current: 'os',
    chapter: 0,
    completedChapters: [],
    inventory: [],
    currentChannel: 'general',
    storyChannel: null,
    requiredResponse: null,
    typedIndex: 0,
    draftText: '',
    isAwaitingType: false,
    isPlayingDialogue: false,
    dialogueQueue: [],
    dialoguePaused: false,
    mentionCounts: {
        general: 0,
        announcements: 0,
        'files-for-columbia': 0,
        sessions: 0,
        unreleased: 0
    },
    badgeDirty: {},
    badgeTimer: null,
    channelLogs: {
        general: [],
        announcements: [],
        'files-for-columbia': [],
        sessions: [],
        unreleased: []
    },
    fanMessageInterval: null,
    dialogueTimer: null,
    exportBound: false,
    lastFanIndex: -1,
    selectedFile: null,       // mobile tap-to-assign
    awaitingFinalResponse: false,
    storyPromptActive: false,
    timerStart: null,
    timerInterval: null,
    lockProgress: 0,
    gameOver: false,
    panicEventTimer: null,
    eventQueue: []
};

const StoryScript = {
    chapter1: {
        channel: 'files-for-columbia',
        title: 'promise',
        dialogue: [
            { author: 'slayr', text: 'fuck fuck fuck i think i uploaded the wrong file to columbia' },
            { author: 'chris marek', text: 'slow down. what exactly did you drop in the panel' },
            { author: 'slayr', text: 'i was rushing the distribution panel and dragged promise_v1_rough.wav instead of the final master' },
            { author: 'chris marek', text: "okay. breathe. how long until the release window" },
            { author: 'slayr', text: "no it's not fine the release goes live in an hour and the rough still has that clipped guitar take" },
            { author: 'chris marek', text: '*starts blasting power chords on studio guitar*' },
            { author: 'slayr', text: 'chris why are you playing right now' },
            { author: 'chris marek', text: "panic doesn't help anyone. the chords reset your head. let me handle this." },
            { author: 'slayr', text: 'the guitars... actually helping?' },
            { author: 'chris marek', text: 'always. check the audit log — did columbia already pull the file or is it still staged' },
            { author: 'slayr', text: 'status says staged for review. not live yet' },
            { author: 'chris marek', text: "then we overwrite before review finishes. i'll walk you through the backend path." },
            { author: 'slayr', text: 'if they hear the rough mix first this whole avant nova drop looks unfinished' },
            { author: 'chris marek', text: "so we don't let them. power chords first. overwrite second." },
            { author: 'slayr', text: 'ok. tell me where the overwrite lives' },
            { author: 'chris marek', text: "always. now let's figure out how to overwrite that file before midnight pressure hits." }
        ],
        requiredResponse: "chris don't panic columbia hasn't checked the server yet we can still overwrite the rough mix",
        responseOutcome: 'chris walks you through the distribution panel backend. together you find the overwrite function and swap promise_FINAL_MASTER.wav in before review.'
    },
    chapter2: {
        channel: 'sessions',
        title: 'switch my swag',
        dialogue: [
            { author: 'prettifun', text: 'yo booth ready or we still tuning the chain' },
            { author: 'slayr', text: "yeah mic's hot. come through. headphones are loud though" },
            { author: 'prettifun', text: 'loud is fine. i write better when it feels like a show' },
            { author: 'slayr', text: 'nxah sent that bounce last night — the pocket is nasty' },
            { author: 'prettifun', text: 'heard. vvspipes on the drums too right' },
            { author: 'slayr', text: 'yeah. you freestyle first or you got a written' },
            { author: 'prettifun', text: '*drops verse*' },
            { author: 'prettifun', text: "not gon' switch my swag for you pussies... turned a couple l's into a lesson" },
            { author: 'slayr', text: "that's fire. exactly what we needed on the hook entrance" },
            { author: 'prettifun', text: 'want a second take or we keep this energy raw' },
            { author: 'slayr', text: 'raw feels right. if we polish too hard it loses the punch' },
            { author: 'prettifun', text: "keep the energy. this track's gonna hit different on the tour speakers." }
        ],
        requiredResponse: 'keep the energy on this take prettifun that verse is exactly what switch my swag needed',
        responseOutcome: 'you keep the take clean. sometimes less is more — the booth energy stays intact.'
    },
    chapter3: {
        channel: 'unreleased',
        title: 'nova',
        dialogue: [
            { author: 'm8i', text: '*anonymous discord ping*' },
            { author: 'slayr', text: 'who just pinged unreleased at 3am' },
            { author: 'm8i', text: 'check your dms. beat pack incoming.' },
            { author: 'slayr', text: 'who is this. why no profile pic' },
            { author: 'm8i', text: "doesn't matter. just listen. folder name is nova_sketches" },
            { author: 'slayr', text: '*downloads pack*' },
            { author: 'slayr', text: 'holy shit. these are insane. the first bounce already feels like a title track' },
            { author: 'm8i', text: 'nova. that\'s the one. work your magic.' },
            { author: 'slayr', text: 'you want a cut or do i just produce over it' },
            { author: 'm8i', text: 'produce. stay anonymous. the music should carry the credit.' },
            { author: 'waera', text: 'that pack slap. if you need visual treatment later ping me' },
            { author: 'slayr', text: 'noted. first i need to live in these drums for a week' },
            { author: 'm8i', text: 'good. nova doesn\'t rush.' }
        ],
        requiredResponse: "working on nova now m8i these drums are unreal i'm locking the arrangement tonight",
        responseOutcome: 'you respect the anonymity. the music speaks for itself — nova starts taking shape.'
    },
    chapter4: {
        channel: 'sessions',
        title: 'i got taste',
        dialogue: [
            { author: 'ezcodylee', text: "punk rock energy today. let's go. no soft takes." },
            { author: 'slayr', text: "i've got this verse idea but it's not clicking with the guitars" },
            { author: 'chris marek', text: 'the guitars are doing enough already. listen again without the vocal' },
            { author: 'ezcodylee', text: "trash it. if it's not clicking it's not meant to be." },
            { author: 'slayr', text: 'really? i spent hours on that cadence' },
            { author: 'ezcodylee', text: "so what? hours don't equal truth. if it fights the track, cut it." },
            { author: 'chris marek', text: 'slayr and me on prod can carry a sparse arrangement. trust that' },
            { author: 'ezcodylee', text: "exactly. slayr and chris on prod. that's enough. let the production breathe." },
            { author: 'slayr', text: '*deletes verse*' },
            { author: 'slayr', text: "you're right. this hits harder without it." },
            { author: 'ezcodylee', text: 'taste is knowing what to delete. that\'s the whole song.' },
            { author: 'chris marek', text: 'save the deleted take anyway. maybe it lives somewhere else later' }
        ],
        requiredResponse: "you're right let it breathe the verse was fighting the guitars and the production already says enough",
        responseOutcome: 'the sparse arrangement lets the production shine. i got taste finds its shape in the silence.'
    },
    chapter5: {
        channel: 'general',
        title: 'having anxiety is annoying',
        dialogue: [
            { author: 'nxah', text: 'yo saw you on the road earlier near that diner exit' },
            { author: 'slayr', text: 'yeah... accidentally knocked out an airpod while grabbing the aux' },
            { author: 'nxah', text: 'we pulled over at that roadside diner. laptops out cooking beats on shitty wifi.' },
            { author: 'slayr', text: "anxiety through the roof but the music's flowing somehow" },
            { author: 'nxah', text: 'chat is going crazy in here by the way' },
            { author: 'slayr', text: '@slayr mentions every two seconds. my phone won\'t stop vibrating' },
            { author: 'nxah', text: "that's how it happens sometimes. chaos creates." },
            { author: 'slayr', text: "having anxiety is annoying but the output doesn't lie." },
            { author: 'nxah', text: 'drop a bounce when the diner coffee hits. i got a pad idea' },
            { author: 'slayr', text: 'send it. if we finish a sketch before we get back on the highway that\'s a win' },
            { author: 'nxah', text: 'already cooking. keep the anxiety in the drums — it fits the title' }
        ],
        requiredResponse: 'chaos creates nxah keep sending ideas this roadside session is turning into a real track',
        responseOutcome: 'nxah drops ideas. the track evolves in real-time between airpods, anxiety, and diner wifi.'
    },
    chapter6: {
        channel: 'files-for-columbia',
        title: 'raise my voice',
        dialogue: [
            { author: 'slayr', text: 'columbia needs the final master before midnight or the slot gets pushed' },
            { author: 'chris marek', text: "we're cutting it close but we can make this heist work." },
            { author: 'slayr', text: 'distribution panel is locked again. we need to overwrite the master file like last time' },
            { author: 'chris marek', text: "i'll distract the system with a metadata refresh. you upload the correct file." },
            { author: 'slayr', text: '11:58 pm. this is literally heist movie shit.' },
            { author: 'chris marek', text: 'go go go — raise_my_voice_FINAL_MASTER.wav only. no drafts' },
            { author: 'slayr', text: '*uploading raise_my_voice_FINAL_MASTER.wav*' },
            { author: 'chris marek', text: 'progress bar stuck at 87. don\'t refresh' },
            { author: 'slayr', text: '11:59:45... come on...' },
            { author: 'slayr', text: 'upload complete. we made it.' },
            { author: 'chris marek', text: 'confirm checksum matches. then we celebrate with one chord' },
            { author: 'slayr', text: 'checksum good. midnight didn\'t win tonight' }
        ],
        requiredResponse: 'we made it chris the raise my voice master hit columbia before midnight checksum clean',
        responseOutcome: 'the release is live. perfect timing — the heist lands with seconds to spare.'
    },
    chapter7: {
        channel: 'unreleased',
        title: 'birdbrain',
        dialogue: [
            { author: 'fan123', text: 'BIRDBRAIN WHEN' },
            { author: 'fan456', text: 'we need that bloodluxe cut yesterday' },
            { author: 'slayr', text: "sample issues. can't clear it through the label lawyers" },
            { author: 'jamie paige', text: 'says who' },
            { author: 'slayr', text: 'the label said. they want a rewrite or a kill' },
            { author: 'jamie paige', text: 'talk to me directly. we can work this out with ok glass too.' },
            { author: 'ok glass', text: 'clearance is possible if you credit clean and keep the flip respectful' },
            { author: 'slayr', text: '*updates pfp to teto*' },
            { author: 'waera', text: 'teto era unlocked. visual pack cooking if birdbrain moves' },
            { author: 'slayr', text: '1 or 2 🐥🧠' },
            { author: 'jamie paige', text: 'two. lean into the chaos' },
            { author: 'slayr', text: 'previewing on half blood tour stage now' },
            { author: 'slayr', text: "@pamiejaige midnight drop. let's do this." },
            { author: 'jamie paige', text: 'send the stem. birdbrain deserves to live' }
        ],
        requiredResponse: "midnight drop let's do this jamie sample cleared teto pfp locked birdbrain is real",
        responseOutcome: 'the crowd goes wild. birdbrain is born — clearance, chaos, and a teto pfp for the timeline.'
    },
    epilogue: {
        channel: 'announcements',
        title: 'brain fog',
        dialogue: [
            { author: 'slayr', text: 'avant nova is out now.' },
            { author: 'slayr', text: 'to everyone who followed this journey — thank you.' },
            { author: 'waera', text: '*animated graphic avatar dancing to brain fog bpm*' },
            { author: 'm8i', text: 'nova to brain fog. full circle.' },
            { author: 'chris marek', text: 'power chords for the credits roll' },
            { author: 'nxah', text: 'roadside anxiety paid off' },
            { author: 'slayr', text: 'this is just the beginning.' },
            { author: 'waera', text: 'avatar still dancing. bpm locked. see you in the fog.' }
        ],
        requiredResponse: null,
        responseOutcome: null
    }
};

const ConfusingFiles = [
    { name: 'promise_v1_rough.wav', track: 'promise', correct: false },
    { name: 'promise_FINAL_MASTER.wav', track: 'promise', correct: true },
    { name: 'promise_WRONG_EXPRESS_MIX.wav', track: 'promise', correct: false },
    { name: 'promise_draft_v3.wav', track: 'promise', correct: false },
    { name: 'promise_REAL_FINAL_THIS_TIME.wav', track: 'promise', correct: false },
    { name: 'switch_my_swag_rough.wav', track: 'switch my swag', correct: false },
    { name: 'switch_my_swag_FINAL_MASTER.wav', track: 'switch my swag', correct: true },
    { name: 'switch_my_swag_v2_booth.wav', track: 'switch my swag', correct: false },
    { name: 'switch_my_swag_wrong_version.wav', track: 'switch my swag', correct: false },
    { name: 'nova_draft_01.wav', track: 'nova', correct: false },
    { name: 'nova_FINAL_MASTER.wav', track: 'nova', correct: true },
    { name: 'nova_wrong_bpm.wav', track: 'nova', correct: false },
    { name: 'nova_m8i_sketch.wav', track: 'nova', correct: false },
    { name: 'i_got_taste_rough.wav', track: 'i got taste', correct: false },
    { name: 'i_got_taste_FINAL_MASTER.wav', track: 'i got taste', correct: true },
    { name: 'i_got_taste_verse_take.wav', track: 'i got taste', correct: false },
    { name: 'i_got_taste_wrong_mix.wav', track: 'i got taste', correct: false },
    { name: 'having_anxiety_rough.wav', track: 'having anxiety is annoying', correct: false },
    { name: 'having_anxiety_FINAL_MASTER.wav', track: 'having anxiety is annoying', correct: true },
    { name: 'having_anxiety_road_bounce.wav', track: 'having anxiety is annoying', correct: false },
    { name: 'having_anxiety_wrong_explicit.wav', track: 'having anxiety is annoying', correct: false },
    { name: 'raise_my_voice_rough.wav', track: 'raise my voice', correct: false },
    { name: 'raise_my_voice_FINAL_MASTER.wav', track: 'raise my voice', correct: true },
    { name: 'raise_my_voice_wrong_take.wav', track: 'raise my voice', correct: false },
    { name: 'raise_my_voice_11_58_pm.wav', track: 'raise my voice', correct: false }
];

const TrackSlots = [
    { id: 1, name: 'promise', required: 'promise_FINAL_MASTER.wav', filled: false, file: null, correct: false },
    { id: 2, name: 'switch my swag', required: 'switch_my_swag_FINAL_MASTER.wav', filled: false, file: null, correct: false },
    { id: 3, name: 'nova', required: 'nova_FINAL_MASTER.wav', filled: false, file: null, correct: false },
    { id: 4, name: 'i got taste', required: 'i_got_taste_FINAL_MASTER.wav', filled: false, file: null, correct: false },
    { id: 5, name: 'having anxiety is annoying', required: 'having_anxiety_FINAL_MASTER.wav', filled: false, file: null, correct: false },
    { id: 6, name: 'raise my voice', required: 'raise_my_voice_FINAL_MASTER.wav', filled: false, file: null, correct: false }
];

/* 50+ unique fan messages; chapters: which chapter vibes they lean toward (0 = anytime) */
const FanMessages = [
    { author: 'fanboy_2024', text: '@slayr IS THE EP DROPPING AT MIDNIGHT???', chapters: [0, 1, 6] },
    { author: 'music_lover99', text: '@slayr WHY IS THE MIX WEIRD ON APPLE MUSIC', chapters: [0, 1] },
    { author: 'slayr_stan', text: '@slayr WE NEED BIRDBRAIN NOW', chapters: [0, 7] },
    { author: 'beat_head', text: '@slayr your production is insane btw', chapters: [0] },
    { author: 'fan123', text: '@slayr can we get a release date', chapters: [0] },
    { author: 'hype_master', text: '@slayr this is gonna be album of the year', chapters: [0, 8] },
    { author: 'music_critic', text: '@slayr the transitions are fire', chapters: [0] },
    { author: 'slayr_fan', text: '@slayr been waiting for this forever', chapters: [0] },
    { author: 'bass_head', text: '@slayr the low end on this track is crazy', chapters: [0, 3] },
    { author: 'producer_fan', text: '@slayr what plugins did you use on promise', chapters: [0, 1] },
    { author: 'fan_girl', text: "@slayr you're literally a genius", chapters: [0] },
    { author: 'music_nerd', text: '@slayr the sampling is so creative', chapters: [0, 7] },
    { author: 'hype_beast', text: '@slayr this is the sound we needed', chapters: [0] },
    { author: 'fan_x', text: "@slayr can't stop listening to promise", chapters: [1] },
    { author: 'music_head', text: '@slayr the collabs are perfect', chapters: [0, 2] },
    { author: 'nova_enjoyer', text: '@slayr nova goes so hard leak the bounce', chapters: [3] },
    { author: 'columbia_spy', text: '@slayr upload the right masters please', chapters: [1, 6] },
    { author: 'airpod_victim', text: '@slayr having anxiety is annoying is my life', chapters: [5] },
    { author: 'swag_switcher', text: '@slayr switch my swag on loop rn', chapters: [2] },
    { author: 'teto_pfp', text: '@slayr birdbrain teto era when', chapters: [7] },
    { author: 'tour_leak', text: '@slayr any beat leaks for the columbia pack', chapters: [0, 3] },
    { author: 'tour_dates', text: '@slayr half blood tour dates updated yet', chapters: [0, 7] },
    { author: 'upload_glitch', text: '@slayr apple music still glitching on the upload', chapters: [1, 6] },
    { author: 'rough_mix_spy', text: '@slayr someone said the wrong promise mix hit the server', chapters: [1] },
    { author: 'power_chord', text: '@slayr chris marek guitars hitting different', chapters: [1, 4, 6] },
    { author: 'booth_kid', text: '@slayr prettifun verse on switch my swag is illegal', chapters: [2] },
    { author: 'anon_pack', text: '@slayr who is m8i fr give us the pack', chapters: [3] },
    { author: 'taste_police', text: '@slayr i got taste sparse mix is elite', chapters: [4] },
    { author: 'diner_wifi', text: '@slayr cooking beats at a roadside diner is so real', chapters: [5] },
    { author: 'midnight_heist', text: '@slayr raise my voice better hit before 12', chapters: [6] },
    { author: 'sample_clear', text: '@slayr jamie paige clearance when for birdbrain', chapters: [7] },
    { author: 'ok_glass_fan', text: '@slayr ok glass flip credits need to be clean', chapters: [7] },
    { author: 'waera_vis', text: '@slayr waera avatar on brain fog goes crazy', chapters: [8] },
    { author: 'fog_bpm', text: '@slayr brain fog bpm synced dancing avatar PLEASE', chapters: [8] },
    { author: 'mention_spam1', text: '@slayr @slayr @slayr answer the chat', chapters: [0, 5] },
    { author: 'mention_spam2', text: 'yo @slayr the server is melting', chapters: [0, 5] },
    { author: 'vinyl_hope', text: '@slayr any avant nova vinyl press talk', chapters: [0, 8] },
    { author: 'stem_beg', text: '@slayr drop instrumental stems for producers', chapters: [0, 3] },
    { author: 'mix_note', text: '@slayr the columbia upload UI looks cursed', chapters: [1, 6] },
    { author: 'live_clip', text: '@slayr that tour preview clip is stuck in my head', chapters: [7] },
    { author: 'anxiety_real', text: '@slayr having anxiety is annoying title of my year', chapters: [5] },
    { author: 'nxah_pad', text: '@slayr nxah pads on the road track slap', chapters: [5] },
    { author: 'ez_punk', text: '@slayr ezcodylee energy on i got taste is perfect', chapters: [4] },
    { author: 'delete_verse', text: '@slayr deleting a verse takes guts fr', chapters: [4] },
    { author: 'final_master', text: '@slayr FINAL_MASTER in the filename is elite comedy', chapters: [0, 1] },
    { author: 'wrong_wav', text: '@slayr who still uploads _v1_rough by accident', chapters: [1] },
    { author: 'checksum', text: '@slayr checksum clean or we riot', chapters: [6] },
    { author: 'pamie', text: '@slayr @pamiejaige birdbrain midnight when', chapters: [7] },
    { author: 'lair_mod', text: 'slow down chat @slayr will talk when the upload finishes', chapters: [0, 6] },
    { author: '74k_online', text: '74k online and still nobody has the tracklist leak @slayr', chapters: [0] },
    { author: 'swag_loop', text: '@slayr switch my swag 3am loop status', chapters: [2] },
    { author: 'nova_title', text: '@slayr nova HAS to be the title energy', chapters: [3] },
    { author: 'columbia_clock', text: '@slayr midnight columbia clock is evil', chapters: [6] },
    { author: 'teto_vote', text: '@slayr 1 or 2 on the teto pfp poll', chapters: [7] },
    { author: 'thank_u', text: '@slayr thank you for avant nova seriously', chapters: [8] },
    { author: 'beginning', text: '@slayr "this is just the beginning" we believe you', chapters: [8] }
];

const ROLE_CLASS = {
    slayr: 'host',
    'chris marek': 'producer',
    nxah: 'producer',
    m8i: 'producer',
    waera: 'producer',
    prettifun: 'guest',
    ezcodylee: 'guest',
    'jamie paige': 'guest',
    'ok glass': 'guest',
    system: 'system'
};

/* ---------- DOM refs ---------- */
let osDesktop, discordServer, startMenu, fileExplorer, sonyPanel;
let charactersModal, creditsModal, chaptersModal, fileList, trackSlotsContainer;
let chatArea, chatInput, sendBtn, typingPrompt, gameTransition, transitionText;
let endScreen, exportBtn, exportStatus, chapterIndicator, typingProgress, touchDragGhost, skipBtn;
let countdownEl, lockProgressEl, endTitleEl, endSubtitleEl;

function cacheDom() {
    osDesktop = document.getElementById('os-desktop');
    discordServer = document.getElementById('discord-server');
    startMenu = document.getElementById('start-menu');
    fileExplorer = document.getElementById('file-explorer');
    sonyPanel = document.getElementById('sony-panel');
    charactersModal = document.getElementById('characters-modal');
    creditsModal = document.getElementById('credits-modal');
    chaptersModal = document.getElementById('chapters-modal');
    fileList = document.getElementById('file-list');
    trackSlotsContainer = document.getElementById('track-slots');
    chatArea = document.getElementById('chat-area');
    chatInput = document.getElementById('chat-input');
    sendBtn = document.getElementById('send-btn');
    typingPrompt = document.getElementById('typing-prompt');
    typingProgress = document.getElementById('typing-progress');
    touchDragGhost = document.getElementById('touch-drag-ghost');
    skipBtn = document.getElementById('chapter-skip-btn');
    countdownEl = document.getElementById('countdown-timer');
    lockProgressEl = document.getElementById('lock-progress');
    endTitleEl = document.getElementById('end-title');
    endSubtitleEl = document.getElementById('end-subtitle');
    GameState._typingProgressWrap = document.getElementById('typing-progress-wrap');
    gameTransition = document.getElementById('game-transition');
    transitionText = document.getElementById('transition-text');
    endScreen = document.getElementById('end-screen');
    exportBtn = document.getElementById('export-btn');
    exportStatus = document.getElementById('export-status');
    chapterIndicator = document.getElementById('chapter-indicator');
}

function randomGap() {
    return PACING.dialogueGapMin + Math.floor(Math.random() * (PACING.dialogueGapMax - PACING.dialogueGapMin + 1));
}

/* ---------- INIT ---------- */
function init() {
    cacheDom();
    initializeOS();
    initializeDiscord();
    initializeFileExplorer();
    initializeTrackSlots();
    bindExportButton();
    updateClock();
    setInterval(updateClock, 1000);
}

/* ---------- OS ---------- */
function initializeOS() {
    document.querySelectorAll('.desktop-icon').forEach((icon) => {
        icon.addEventListener('click', () => handleDesktopIcon(icon.dataset.action));
    });

    document.getElementById('start-button').addEventListener('click', (e) => {
        e.stopPropagation();
        toggleStartMenu();
    });

    document.querySelectorAll('.start-btn').forEach((btn) => {
        btn.addEventListener('click', () => handleStartButton(btn.dataset.action, btn));
    });

    document.querySelectorAll('.window .close-btn').forEach((btn) => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            btn.closest('.window').classList.add('hidden');
        });
    });

    document.querySelectorAll('.menu-item').forEach((item) => {
        item.addEventListener('click', () => handleMenuItem(item.dataset.action, item));
    });

    document.querySelectorAll('.credit-item').forEach((item) => {
        item.querySelector('.credit-header').addEventListener('click', () => {
            item.classList.toggle('active');
        });
    });

    document.querySelectorAll('.window').forEach((win) => makeDraggable(win));

    const replayBtn = document.getElementById('replay-btn');
    if (replayBtn) {
        replayBtn.addEventListener('click', () => {
            endScreen.classList.add('hidden');
            switchToOS();
        });
    }

    document.addEventListener('click', (e) => {
        if (!startMenu.classList.contains('hidden') &&
            !startMenu.contains(e.target) &&
            e.target.id !== 'start-button') {
            startMenu.classList.add('hidden');
        }
    });
}

function handleDesktopIcon(action) {
    switch (action) {
        case 'file-explorer':
            fileExplorer.classList.remove('hidden');
            bumpTaskbar('file explorer');
            break;
        case 'chrome':
            sonyPanel.classList.remove('hidden');
            bumpTaskbar('chrome — sony panel');
            break;
        case 'start-menu':
            toggleStartMenu();
            break;
        default:
            break;
    }
}

function handleStartButton(action, element) {
    if (element.classList.contains('locked')) return;

    switch (action) {
        case 'start-game':
            launchDesktop();
            break;
        case 'chapters':
            openChaptersModal();
            break;
        case 'characters':
            charactersModal.classList.remove('hidden');
            break;
        case 'credits':
            creditsModal.classList.remove('hidden');
            break;
        default:
            break;
    }
}

function handleMenuItem(action, element) {
    if (element.classList.contains('locked')) return;
    handleStartButton(action, element);
    startMenu.classList.add('hidden');
}

function toggleStartMenu() {
    startMenu.classList.toggle('hidden');
}

function launchDesktop() {
    osDesktop.classList.add('desktop-mode');
    document.getElementById('wallpaper').style.display = 'none';
    document.getElementById('desktop-icons').style.display = 'flex';
    document.getElementById('taskbar').style.display = 'flex';

    setTimeout(() => {
        fileExplorer.classList.remove('hidden');
        sonyPanel.classList.remove('hidden');
        bumpTaskbar('file explorer');
        bumpTaskbar('chrome — sony panel');
    }, 350);
}

function bumpTaskbar(label) {
    const bar = document.getElementById('taskbar-windows');
    const existing = Array.from(bar.children).find((el) => el.textContent === label);
    if (existing) return;
    const item = document.createElement('div');
    item.className = 'taskbar-item';
    item.textContent = label;
    bar.appendChild(item);
}

function makeDraggable(element) {
    const header = element.querySelector('.window-header');
    if (!header) return;

    let dragging = false;
    let offsetX = 0;
    let offsetY = 0;

    header.addEventListener('mousedown', (e) => {
        if (e.target.closest('.close-btn')) return;
        dragging = true;
        const rect = element.getBoundingClientRect();
        offsetX = e.clientX - rect.left;
        offsetY = e.clientY - rect.top;
        element.style.transform = 'none';
        element.style.zIndex = String(Date.now() % 100000);
    });

    document.addEventListener('mousemove', (e) => {
        if (!dragging) return;
        element.style.left = `${Math.max(0, e.clientX - offsetX)}px`;
        element.style.top = `${Math.max(0, e.clientY - offsetY)}px`;
    });

    document.addEventListener('mouseup', () => {
        dragging = false;
    });
}

function updateClock() {
    const el = document.getElementById('taskbar-clock');
    if (!el) return;
    el.textContent = new Date().toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit'
    });
}

function openChaptersModal() {
    const list = document.getElementById('chapters-list');
    list.innerHTML = '';
    for (let i = 1; i <= 7; i++) {
        const ch = StoryScript[`chapter${i}`];
        const row = document.createElement('div');
        row.className = 'chapter-row' + (GameState.completedChapters.includes(i) ? ' done' : '');
        row.textContent = `chapter ${i}: ${ch.title}` +
            (GameState.completedChapters.includes(i) ? ' ✓' : ' — locked until played');
        list.appendChild(row);
    }
    const epi = document.createElement('div');
    epi.className = 'chapter-row' + (GameState.completedChapters.includes(8) ? ' done' : '');
    epi.textContent = 'epilogue: brain fog' +
        (GameState.completedChapters.includes(8) ? ' ✓' : '');
    list.appendChild(epi);
    chaptersModal.classList.remove('hidden');
}

/* ---------- FILE EXPLORER / DRAG DROP ---------- */
function initializeFileExplorer() {
    renderFileList();
}

function renderFileList() {
    fileList.innerHTML = '';
    ConfusingFiles.forEach((file) => {
        const item = document.createElement('div');
        item.className = 'file-item';
        item.draggable = true;
        item.dataset.file = file.name;
        item.dataset.track = file.track;
        item.dataset.correct = String(file.correct);
        item.innerHTML = `<span class="file-icon">🎵</span><span class="file-name">${file.name}</span>`;
        item.addEventListener('dragstart', handleDragStart);
        item.addEventListener('dragend', handleDragEnd);
        item.addEventListener('click', () => selectFileForMobile(item, file));
        item.addEventListener('touchstart', (e) => {
            if (e.touches.length !== 1) return;
            if (e.cancelable) e.preventDefault();
            selectFileForMobile(item, file);
            beginTouchDrag(item, file, e.touches[0]);
        }, { passive: false });
        item.addEventListener('touchmove', (e) => {
            if (!GameState.touchDraggingFile) return;
            if (e.cancelable) e.preventDefault();
            updateTouchDrag(e.touches[0]);
        }, { passive: false });
        item.addEventListener('touchend', (e) => {
            if (e.cancelable) e.preventDefault();
            endTouchDrag(e.changedTouches[0]);
        }, { passive: false });
        item.addEventListener('touchcancel', () => endTouchDrag());
        fileList.appendChild(item);
    });
}

function selectFileForMobile(itemEl, file) {
    document.querySelectorAll('.file-item.selected').forEach((el) => el.classList.remove('selected'));
    itemEl.classList.add('selected');
    GameState.selectedFile = file;
    if (exportStatus) {
        exportStatus.textContent = `selected: ${file.name} — drag or tap a track slot`;
    }
}

function beginTouchDrag(itemEl, file, touch) {
    GameState.touchDraggingFile = { file, element: itemEl };
    itemEl.classList.add('dragging');
    if (touchDragGhost) {
        touchDragGhost.textContent = file.name;
        touchDragGhost.classList.remove('hidden');
        touchDragGhost.style.left = `${touch.clientX + 12}px`;
        touchDragGhost.style.top = `${touch.clientY + 12}px`;
    }
}

function updateTouchDrag(touch) {
    if (!touchDragGhost || !GameState.touchDraggingFile) return;
    touchDragGhost.style.left = `${touch.clientX + 12}px`;
    touchDragGhost.style.top = `${touch.clientY + 12}px`;
}

function endTouchDrag(touchPoint) {
    if (!GameState.touchDraggingFile) return;
    const itemEl = GameState.touchDraggingFile.element;
    itemEl.classList.remove('dragging');
    if (touchDragGhost) {
        touchDragGhost.classList.add('hidden');
    }
    if (touchPoint) {
        const target = document.elementFromPoint(touchPoint.clientX, touchPoint.clientY)?.closest('.track-slot');
        if (target) {
            const slotId = Number(target.dataset.slotId);
            applyFileToSlot(slotId, GameState.touchDraggingFile.file.name, GameState.touchDraggingFile.file.track, GameState.touchDraggingFile.file.correct);
        }
    }
    GameState.touchDraggingFile = null;
}

function handleDragStart(e) {
    e.target.classList.add('dragging');
    e.dataTransfer.setData('text/plain', e.target.dataset.file);
    e.dataTransfer.setData('track', e.target.dataset.track);
    e.dataTransfer.setData('correct', e.target.dataset.correct);
    e.dataTransfer.effectAllowed = 'copy';
}

function handleDragEnd(e) {
    e.target.classList.remove('dragging');
}

function initializeTrackSlots() {
    renderTrackSlots();
}

function renderTrackSlots() {
    trackSlotsContainer.innerHTML = '';
    TrackSlots.forEach((slot) => {
        const el = document.createElement('div');
        let cls = 'track-slot';
        if (slot.filled) {
            cls += ' filled';
            cls += slot.correct ? ' correct' : ' wrong';
        }
        el.className = cls;
        el.dataset.slotId = String(slot.id);
        el.innerHTML = `
            <span class="slot-label">${slot.name}</span>
            <span class="slot-file">${slot.filled ? slot.file : 'drop .wav here (or tap)'}</span>
            <span class="slot-status">${slot.filled ? (slot.correct ? '✓' : '!') : '○'}</span>
        `;
        el.addEventListener('dragover', handleDragOver);
        el.addEventListener('dragleave', handleDragLeave);
        el.addEventListener('drop', handleDrop);
        el.addEventListener('click', () => assignSelectedFileToSlot(slot.id));
        el.addEventListener('touchend', (e) => {
            if (e.cancelable) e.preventDefault();
            assignSelectedFileToSlot(slot.id);
        }, { passive: false });
        trackSlotsContainer.appendChild(el);
    });
    updateExportState();
}

function assignSelectedFileToSlot(slotId) {
    if (!GameState.selectedFile) return;
    const file = GameState.selectedFile;
    applyFileToSlot(slotId, file.name, file.track, file.correct);
    GameState.selectedFile = null;
    document.querySelectorAll('.file-item.selected').forEach((el) => el.classList.remove('selected'));
}

function applyFileToSlot(slotId, fileName, track, correctFlag) {
    const slot = TrackSlots.find((s) => s.id === slotId);
    if (!slot || !fileName) return;

    const meta = ConfusingFiles.find((f) => f.name === fileName);
    const matchesTrack = meta ? meta.track === slot.name : track === slot.name;
    const isCorrect = matchesTrack && meta && meta.correct && fileName === slot.required;

    slot.filled = true;
    slot.file = fileName;
    slot.correct = Boolean(isCorrect);
    renderTrackSlots();
}

function handleDragOver(e) {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
    e.currentTarget.classList.add('drag-over');
}

function handleDragLeave(e) {
    e.currentTarget.classList.remove('drag-over');
}

function handleDrop(e) {
    e.preventDefault();
    e.currentTarget.classList.remove('drag-over');

    const fileName = e.dataTransfer.getData('text/plain');
    const track = e.dataTransfer.getData('track');
    const slotId = parseInt(e.currentTarget.dataset.slotId, 10);
    if (!fileName) return;
    const meta = ConfusingFiles.find((f) => f.name === fileName);
    applyFileToSlot(slotId, fileName, track, meta ? meta.correct : false);
}

function updateExportState() {
    const filled = TrackSlots.filter((s) => s.filled).length;
    exportStatus.textContent = `${filled} / 6 slots filled`;
    // Require full user interaction: all 6 tracks must be dragged in
    exportBtn.disabled = filled < 6;
}

function bindExportButton() {
    if (GameState.exportBound) return;
    exportBtn.addEventListener('click', handleExport);
    GameState.exportBound = true;
}

function handleExport(e) {
    if (e) e.preventDefault();

    const allFilled = TrackSlots.every((s) => s.filled);
    if (!allFilled) {
        exportStatus.textContent = 'fill all 6 slots before export';
        return;
    }

    exportBtn.disabled = true;
    exportStatus.textContent = 'exporting to columbia...';

    const allCorrect = TrackSlots.every((s) => s.correct);
    exportStatus.textContent = allCorrect
        ? 'export complete'
        : 'uploaded — some masters look wrong...';

    showTransition("connecting to slayr's lair...");
    setTimeout(() => {
        switchToDiscord();
        startChapter(1);
    }, PACING.transitionMs);
}

/* ---------- DISCORD ---------- */
function initializeDiscord() {
    document.querySelectorAll('.channel').forEach((channel) => {
        channel.addEventListener('click', () => {
            switchChannel(channel.dataset.channel);
            closeMobilePanels();
        });
    });

    sendBtn.addEventListener('click', sendMessage);
    chatInput.addEventListener('keydown', handleChatInputKeydown);
    chatInput.addEventListener('input', handlePromptInput);

    setupMobileNav();
    if (skipBtn) {
        skipBtn.addEventListener('click', skipChapter);
    }
}

function setupMobileNav() {
    const overlay = document.getElementById('mobile-overlay');
    const sidebar = document.getElementById('discord-sidebar');
    const members = document.getElementById('discord-members');
    const toggleCh = document.getElementById('toggle-channels');
    const toggleMem = document.getElementById('toggle-members');
    const closeCh = document.getElementById('close-channels');
    const closeMem = document.getElementById('close-members');

    if (toggleCh) {
        toggleCh.addEventListener('click', () => {
            if (sidebar) sidebar.classList.add('open');
            if (members) members.classList.remove('open');
            if (overlay) overlay.classList.remove('hidden');
        });
    }
    if (toggleMem) {
        toggleMem.addEventListener('click', () => {
            if (members) members.classList.add('open');
            if (sidebar) sidebar.classList.remove('open');
            if (overlay) overlay.classList.remove('hidden');
        });
    }
    if (closeCh) closeCh.addEventListener('click', closeMobilePanels);
    if (closeMem) closeMem.addEventListener('click', closeMobilePanels);
    if (overlay) overlay.addEventListener('click', closeMobilePanels);
}

function closeMobilePanels() {
    const overlay = document.getElementById('mobile-overlay');
    const sidebar = document.getElementById('discord-sidebar');
    const members = document.getElementById('discord-members');
    if (sidebar) sidebar.classList.remove('open');
    if (members) members.classList.remove('open');
    if (overlay) overlay.classList.add('hidden');
}

function switchChannel(channelName) {
    if (!channelName) return;

    GameState.currentChannel = channelName;
    chatInput.removeAttribute('readonly');
    chatInput.classList.remove('ready');

    document.querySelectorAll('.channel').forEach((ch) => ch.classList.remove('active'));
    const target = document.querySelector(`[data-channel="${channelName}"]`);
    if (target) target.classList.add('active');

    document.getElementById('current-channel-name').textContent = `#${channelName}`;
    chatInput.placeholder = `message #${channelName}`;

    clearMentionBadge(channelName);
    renderChannelLog(channelName);

    if (GameState.dialoguePaused && channelName === GameState.storyChannel && !GameState.isAwaitingType) {
        GameState.dialoguePaused = false;
        if (GameState.chapter === 8) {
            processEpilogueQueue();
        } else {
            processDialogueQueue();
        }
    }
}

function renderChannelLog(channelName) {
    chatArea.innerHTML = '';
    const log = GameState.channelLogs[channelName] || [];
    log.forEach((entry) => {
        appendMessageDom(entry.author, entry.text, entry.isPlayer, entry.isFan, true);
    });
    scrollChatToBottom();
}

function scrollChatToBottom() {
    if (chatArea) {
        chatArea.scrollTop = chatArea.scrollHeight;
    }
}

function switchToDiscord() {
    osDesktop.classList.add('hidden');
    discordServer.classList.remove('hidden');
    GameState.current = 'discord';
    GameState.currentChannel = 'general';
    GameState.gameOver = false;
    GameState.lockProgress = 0;
    GameState.timerStart = Date.now();
    chatInput.removeAttribute('readonly');
    if (sendBtn) sendBtn.disabled = false;
    document.querySelectorAll('.channel').forEach((ch) => ch.classList.remove('active'));
    const general = document.querySelector('[data-channel="general"]');
    if (general) general.classList.add('active');
    document.getElementById('current-channel-name').textContent = '#general';
    chatInput.placeholder = 'message #general';
    renderChannelLog('general');
    stopFanMessageEngine();
    stopPanicEvents();
    stopCountdownTimer();
    startCountdownTimer();
    startFanMessageEngine();
    if (countdownEl) {
        countdownEl.textContent = '00:00';
    }
    if (document.querySelector('.countdown-wrap')) {
        document.querySelector('.countdown-wrap').style.display = 'none';
    }
    if (document.getElementById('lock-progress')) {
        document.getElementById('lock-progress').style.display = 'none';
    }
}

function switchToOS() {
    stopFanMessageEngine();
    stopCountdownTimer();
    stopPanicEvents();
    clearTimeout(GameState.dialogueTimer);
    discordServer.classList.add('hidden');
    endScreen.classList.add('hidden');
    osDesktop.classList.remove('hidden');
    GameState.current = 'os';
    clearTypingPrompt();
}

/* ---------- FAN ENGINE ---------- */
function pickFanMessage() {
    const ch = GameState.chapter || 0;
    const pool = FanMessages.filter((m) =>
        !m.chapters || m.chapters.includes(0) || m.chapters.includes(ch)
    );
    const list = pool.length ? pool : FanMessages;
    let idx = Math.floor(Math.random() * list.length);
    if (list.length > 1 && idx === GameState.lastFanIndex) {
        idx = (idx + 1) % list.length;
    }
    GameState.lastFanIndex = idx;
    return list[idx];
}

function getFanPostChance() {
    if (GameState.chapter === 1) return 0.16;
    if (GameState.chapter <= 3) return 0.34;
    if (GameState.chapter <= 5) return 0.52;
    if (GameState.chapter <= 7) return 0.72;
    return 0.28;
}

function postFanMessage(message) {
    const channel = 'general';
    pushToLog(channel, message.author, message.text, false, true);
    if (GameState.currentChannel === channel) {
        appendMessageDom(message.author, message.text, false, true, true, () => {
            trimFanMessages();
        });
    } else {
        bumpMentionBadge(channel);
    }
}

function startFanMessageEngine() {
    stopFanMessageEngine();
    GameState.fanMessageInterval = setInterval(() => {
        if (GameState.gameOver || GameState.current !== 'discord' || !GameState.chapter) return;
        const chance = getFanPostChance();
        if (Math.random() > chance) return;
        const message = pickFanMessage();
        postFanMessage(message);
    }, PACING.fanIntervalMs);
}

function stopFanMessageEngine() {
    if (GameState.fanMessageInterval) {
        clearInterval(GameState.fanMessageInterval);
        GameState.fanMessageInterval = null;
    }
}

function trimFanMessages() {
    const allFans = chatArea.querySelectorAll('.chat-message.fan-message');
    const overflow = allFans.length - 28;
    for (let i = 0; i < overflow; i++) {
        allFans[i].remove();
    }
}

function bumpMentionBadge(channel) {
    GameState.mentionCounts[channel] = (GameState.mentionCounts[channel] || 0) + 1;
    GameState.badgeDirty[channel] = true;
    scheduleBadgeFlush();
}

function scheduleBadgeFlush() {
    if (GameState.badgeTimer) return;
    GameState.badgeTimer = setTimeout(() => {
        GameState.badgeTimer = null;
        Object.keys(GameState.badgeDirty).forEach((channel) => {
            if (GameState.badgeDirty[channel]) {
                updateBadgeDisplay(channel);
                GameState.badgeDirty[channel] = false;
            }
        });
    }, PACING.badgeThrottleMs);
}

function updateBadgeDisplay(channel) {
    const badge = document.querySelector(`[data-badge="${channel}"]`);
    if (!badge) return;
    const count = GameState.mentionCounts[channel] || 0;
    if (count <= 0 || GameState.currentChannel === channel) {
        badge.classList.add('hidden');
        badge.textContent = '[🔴 0]';
        return;
    }
    // Cap displayed count so UI doesn't twitch on huge spikes
    const shown = count > 99 ? '99+' : String(count);
    badge.textContent = `[🔴 ${shown}]`;
    badge.classList.remove('hidden');
}

function clearMentionBadge(channel) {
    GameState.mentionCounts[channel] = 0;
    updateBadgeDisplay(channel);
}

function triggerFanReply(channel, sourceText = '') {
    if (channel !== 'general' || GameState.gameOver || GameState.current !== 'discord') return;
    if (Math.random() > 0.42) return;

    const text = String(sourceText || GameState.draftText || GameState.requiredResponse || '').trim();
    const fanReplyMap = [
        { pattern: /upload|master|columbia|release|sound|mix/i, replies: [
            { author: 'columbia_spy', text: "yo @slayr the upload looks sketchy — fix the master before the leak hits" },
            { author: 'upload_glitch', text: '@slayr the columbia UI is wild. hope the file is right' }
        ]},
        { pattern: /birdbrain|teto|midnight|drop|cleared/i, replies: [
            { author: 'teto_pfp', text: '@slayr birdbrain midnight drop or riot' },
            { author: 'sample_clear', text: '@slayr jamie paige clearance vibes please' }
        ]},
        { pattern: /anxiety|diner|road|wifi/i, replies: [
            { author: 'diner_wifi', text: '@slayr roadside session energy is insane' },
            { author: 'anxiety_real', text: '@slayr having anxiety is annoying legit' }
        ]},
        { pattern: /swag|verse|raw|energy/i, replies: [
            { author: 'booth_kid', text: "@slayr prettifun verse on switch my swag is illegal" },
            { author: 'swag_loop', text: '@slayr switch my swag loop status is crazy' }
        ]},
        { pattern: /nova|pack|anonymous|m8i/i, replies: [
            { author: 'anon_pack', text: '@slayr who is m8i fr give us the pack' },
            { author: 'nova_title', text: '@slayr nova HAS to be the title energy' }
        ]}
    ];

    let chosen = null;
    for (const bucket of fanReplyMap) {
        if (bucket.pattern.test(text)) {
            chosen = bucket.replies[Math.floor(Math.random() * bucket.replies.length)];
            break;
        }
    }
    if (!chosen) {
        chosen = pickFanMessage();
    }
    postFanMessage(chosen);
}

/* ---------- CHAT / TYPEWRITER / TYPING ---------- */
function pushToLog(channel, author, text, isPlayer, isFan) {
    if (!GameState.channelLogs[channel]) GameState.channelLogs[channel] = [];
    GameState.channelLogs[channel].push({ author, text, isPlayer: !!isPlayer, isFan: !!isFan });
    const log = GameState.channelLogs[channel];
    if (log.length > 100) GameState.channelLogs[channel] = log.slice(-100);
}

function addMessage(author, text, isPlayer, channel, onDone, isFan = false) {
    const targetChannel = channel || GameState.currentChannel;
    pushToLog(targetChannel, author, text, isPlayer, isFan);

    if (GameState.currentChannel === targetChannel) {
        const useTypewriter = !isPlayer && author !== 'system';
        appendMessageDom(author, text, isPlayer, isFan, !useTypewriter, onDone);
    } else {
        bumpMentionBadge(targetChannel);
        if (onDone) onDone();
    }

    if (targetChannel === 'general' && !isPlayer && author !== 'system' && author !== 'slayr') {
        triggerFanReply(targetChannel);
    }
}

/**
 * @param {boolean} instant - skip typewriter (logs / fan spam)
 * @param {Function} [onDone]
 */
function appendMessageDom(author, text, isPlayer, isFan, instant, onDone) {
    const messageDiv = document.createElement('div');
    messageDiv.className = 'chat-message' + (isFan ? ' fan-message' : '');

    const avatar = document.createElement('div');
    avatar.className = 'message-avatar';
    const role = ROLE_CLASS[author] || (isFan ? 'fan' : '');
    if (role === 'host' || author === 'slayr') avatar.classList.add('host');
    else if (role === 'system') avatar.classList.add('system');
    else if (isFan) avatar.classList.add('fan');
    avatar.textContent = author.charAt(0).toUpperCase();

    const content = document.createElement('div');
    content.className = 'message-content';

    const header = document.createElement('div');
    header.className = 'message-header';

    const authorSpan = document.createElement('span');
    authorSpan.className = 'message-author' + (ROLE_CLASS[author] ? ` ${ROLE_CLASS[author]}` : '');
    authorSpan.textContent = author;

    const timestamp = document.createElement('span');
    timestamp.className = 'message-timestamp';
    timestamp.textContent = new Date().toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit'
    });

    const textDiv = document.createElement('div');
    textDiv.className = 'message-text';

    header.appendChild(authorSpan);
    header.appendChild(timestamp);
    content.appendChild(header);
    content.appendChild(textDiv);
    messageDiv.appendChild(avatar);
    messageDiv.appendChild(content);
    chatArea.appendChild(messageDiv);
    scrollChatToBottom();

    if (instant || isPlayer || isFan) {
        textDiv.innerHTML = formatMentions(text);
        if (onDone) onDone();
        return textDiv;
    }

    typewriterInto(textDiv, text, () => {
        chatArea.scrollTop = chatArea.scrollHeight;
        if (onDone) onDone();
    });
    return textDiv;
}

function typewriterInto(element, fullText, onDone) {
    let i = 0;
    element.textContent = '';
    const tick = () => {
        if (i >= fullText.length) {
            element.innerHTML = formatMentions(fullText);
            if (onDone) onDone();
            return;
        }
        element.textContent = fullText.slice(0, i + 1);
        i += 1;
        chatArea.scrollTop = chatArea.scrollHeight;
        setTimeout(tick, PACING.typewriterMs);
    };
    tick();
}

function formatMentions(text) {
    const escaped = String(text)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
    return escaped.replace(/@([\w]+)/g, '<span class="mention">@$1</span>');
}

function handlePromptInput() {
    if (!GameState.isAwaitingType) return;
    GameState.draftText = chatInput.value || '';
    GameState.typedIndex = GameState.draftText.length;
    chatInput.classList.toggle('ready', GameState.draftText === GameState.requiredResponse);
    updateTypingProgress();
}

function handleChatInputKeydown(e) {
    if (e.key === 'Enter') {
        e.preventDefault();
        sendMessage();
        return;
    }

    if (e.key === 'Escape' || e.key === 'Backspace' || e.key === 'Tab' || e.key === 'CapsLock') {
        return;
    }

    if (e.metaKey || e.ctrlKey || e.altKey) return;
}

function updateTypingProgress() {
    if (!typingProgress || !GameState.requiredResponse) return;
    const total = GameState.requiredResponse.length;
    const done = Math.min(total, GameState.typedIndex);
    const pct = total ? Math.round((done / total) * 100) : 0;
    typingProgress.style.width = `${pct}%`;
    typingProgress.setAttribute('aria-valuenow', String(pct));
}

function showTypingPrompt(requiredText) {
    GameState.requiredResponse = requiredText;
    GameState.draftText = '';
    GameState.typedIndex = 0;
    GameState.isAwaitingType = true;
    chatInput.value = '';
    chatInput.classList.remove('ready');
    typingPrompt.innerHTML = '<span class="prompt-line">type the response yourself</span>';
    typingPrompt.classList.add('active');
    chatInput.removeAttribute('readonly');
    if (typingProgress) {
        typingProgress.style.width = '0%';
        const wrap = GameState._typingProgressWrap || typingProgress.parentElement;
        if (wrap) wrap.classList.remove('hidden');
    }
    if (skipBtn && GameState.chapter === 1) {
        skipBtn.classList.remove('hidden');
    }
    chatInput.focus();
}

function escapeHtml(str) {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

function clearTypingPrompt() {
    GameState.requiredResponse = null;
    GameState.draftText = '';
    GameState.typedIndex = 0;
    GameState.isAwaitingType = false;
    typingPrompt.classList.remove('active');
    typingPrompt.textContent = '';
    chatInput.value = '';
    chatInput.classList.remove('ready');
    if (skipBtn) {
        skipBtn.classList.add('hidden');
    }
    if (typingProgress) {
        typingProgress.style.width = '0%';
        const wrap = GameState._typingProgressWrap || typingProgress.parentElement;
        if (wrap) wrap.classList.add('hidden');
    }
}

function normalizeResponseText(text) {
    return String(text || '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, ' ')
        .trim();
}

function isAcceptedResponse(input, expected) {
    const inputNorm = normalizeResponseText(input);
    const expectedNorm = normalizeResponseText(expected);
    if (!inputNorm || !expectedNorm) return false;
    return inputNorm === expectedNorm || inputNorm.includes(expectedNorm) || expectedNorm.includes(inputNorm);
}

function sendMessage() {
    if (GameState.gameOver) return;

    const typedValue = (chatInput.value || '').trim();
    if (!typedValue) return;

    const channel = GameState.storyChannel || GameState.currentChannel;
    if (GameState.currentChannel !== channel) {
        switchChannel(channel);
    }

    if (GameState.isAwaitingType && GameState.requiredResponse && !isAcceptedResponse(typedValue, GameState.requiredResponse)) {
        triggerGameOver('COLUMBIA LOCKED THE MASTERS', 'the wrong path hit the server. the masters are locked.');
        return;
    }

    addMessage('slayr', typedValue, true, channel);
    triggerFanReply('general', typedValue);
    chatInput.value = '';
    clearTypingPrompt();
    if (GameState.lockProgress < 100) {
        GameState.lockProgress = Math.min(100, GameState.lockProgress + 8);
        updateLockUI();
    }

    const chapter = getCurrentChapterData();
    const replyText = chapter && chapter.responseOutcome ? chapter.responseOutcome : 'i hear you. we keep this line moving.';
    setTimeout(() => {
        addMessage('chris marek', replyText, false, channel, () => {
            triggerFanReply('general', replyText);
            chatInput.focus();
            completeChapter();
        });
    }, PACING.outcomeDelayMs);
}

function getCurrentChapterData() {
    if (GameState.chapter >= 1 && GameState.chapter <= 7) {
        return StoryScript[`chapter${GameState.chapter}`];
    }
    if (GameState.chapter === 8) return StoryScript.epilogue;
    return null;
}

/* ---------- STORY ---------- */
function startChapter(chapterNum) {
    if (GameState.gameOver) return;
    if (chapterNum > 7) {
        startEpilogue();
        return;
    }

    clearTimeout(GameState.dialogueTimer);
    clearTypingPrompt();

    GameState.chapter = chapterNum;
    GameState.isPlayingDialogue = true;
    GameState.dialoguePaused = false;

    const chapter = StoryScript[`chapter${chapterNum}`];
    GameState.storyChannel = chapter.channel;

    if (chapterIndicator) {
        chapterIndicator.textContent = `chapter ${chapterNum}: ${chapter.title}`;
    }
    showTransition(`chapter ${chapterNum}: ${chapter.title}`);

    setTimeout(() => {
        switchChannel(chapter.channel);
        playChapterDialogue(chapter);
    }, PACING.transitionMs);
}

function playChapterDialogue(chapter) {
    GameState.dialogueQueue = chapter.dialogue.map((d) => ({ ...d }));
    processDialogueQueue();
}

function processDialogueQueue() {
    if (GameState.dialoguePaused || GameState.gameOver) return;

    if (GameState.currentChannel !== GameState.storyChannel) {
        GameState.dialoguePaused = true;
        return;
    }

    if (GameState.dialogueQueue.length === 0) {
        GameState.isPlayingDialogue = false;
        if (skipBtn && GameState.chapter === 1) {
            skipBtn.classList.remove('hidden');
        }
        const chapter = getCurrentChapterData();
        if (chapter && chapter.requiredResponse) {
            GameState.dialogueTimer = setTimeout(() => {
                if (!GameState.isAwaitingType) {
                    showTypingPrompt(chapter.requiredResponse);
                }
            }, PACING.promptDelayMs);
        } else {
            completeChapter();
        }
        return;
    }

    const line = GameState.dialogueQueue.shift();
    addMessage(line.author, line.text, false, GameState.storyChannel, () => {
        GameState.dialogueTimer = setTimeout(() => {
            processDialogueQueue();
        }, randomGap());
    });
}

function completeChapter() {
    if (GameState.gameOver) return;
    if (!GameState.completedChapters.includes(GameState.chapter)) {
        GameState.completedChapters.push(GameState.chapter);
    }

    unlockChaptersMenu();

    const finished = GameState.chapter;
    clearTimeout(GameState.dialogueTimer);
    clearTypingPrompt();
    if (chapterIndicator) {
        chapterIndicator.textContent = `chapter ${finished}: ${getCurrentChapterData()?.title || 'active'}`;
    }

    setTimeout(() => {
        if (finished < 7) {
            startChapter(finished + 1);
        } else if (finished === 7) {
            startEpilogue();
        }
    }, PACING.chapterBreathMs);
}

function skipChapter() {
    if (GameState.chapter === 1) {
        clearTimeout(GameState.dialogueTimer);
        clearTypingPrompt();
        startChapter(2);
    }
}


function unlockChaptersMenu() {
    document.querySelectorAll('[data-action="chapters"]').forEach((el) => {
        el.classList.remove('locked');
        if (el.classList.contains('start-btn') || el.classList.contains('menu-item')) {
            el.textContent = el.textContent.replace(' 🔒', '').replace('🔒', '').trim();
            if (!el.textContent.includes('chapters')) el.textContent = 'chapters';
        }
    });
}

function startEpilogue() {
    clearTimeout(GameState.dialogueTimer);
    clearTypingPrompt();

    GameState.chapter = 8;
    GameState.isPlayingDialogue = true;
    GameState.dialoguePaused = false;

    const epilogue = StoryScript.epilogue;
    GameState.storyChannel = epilogue.channel;
    if (chapterIndicator) {
        chapterIndicator.textContent = 'epilogue: brain fog';
    }
    showTransition('epilogue: brain fog');

    setTimeout(() => {
        switchChannel(epilogue.channel);
        GameState.dialogueQueue = epilogue.dialogue.map((d) => ({ ...d }));
        processEpilogueQueue();
    }, PACING.transitionMs);
}

function processEpilogueQueue() {
    if (GameState.dialoguePaused) return;

    if (GameState.currentChannel !== GameState.storyChannel) {
        GameState.dialoguePaused = true;
        return;
    }

    if (GameState.dialogueQueue.length === 0) {
        GameState.isPlayingDialogue = false;
        if (!GameState.completedChapters.includes(8)) {
            GameState.completedChapters.push(8);
        }
        setTimeout(() => {
            showTransition('avant nova — complete');
            setTimeout(() => {
                endScreen.classList.remove('hidden');
            }, PACING.transitionMs);
        }, 1400);
        return;
    }

    const line = GameState.dialogueQueue.shift();
    addMessage(line.author, line.text, false, GameState.storyChannel, () => {
        GameState.dialogueTimer = setTimeout(() => {
            processEpilogueQueue();
        }, randomGap());
    });
}

/* ---------- TRANSITIONS ---------- */
function showTransition(text) {
    transitionText.textContent = text;
    gameTransition.classList.remove('hidden');
    setTimeout(() => {
        gameTransition.classList.add('hidden');
    }, PACING.transitionMs);
}

function startCountdownTimer() {
    stopCountdownTimer();
    GameState.timerStart = Date.now();
    GameState.timerInterval = setInterval(() => {
        if (GameState.gameOver) return;
        updateCountdownUI();
        if (Date.now() - GameState.timerStart >= PACING.countdownMs) {
            triggerGameOver();
        }
    }, 250);
}

function stopCountdownTimer() {
    if (GameState.timerInterval) {
        clearInterval(GameState.timerInterval);
        GameState.timerInterval = null;
    }
}

function updateCountdownUI() {
    if (!countdownEl) return;
    const remainingMs = Math.max(0, PACING.countdownMs - (Date.now() - GameState.timerStart));
    const mins = String(Math.floor(remainingMs / 60000)).padStart(2, '0');
    const secs = String(Math.floor((remainingMs % 60000) / 1000)).padStart(2, '0');
    countdownEl.textContent = `${mins}:${secs}`;
    countdownEl.classList.remove('warning', 'critical');
    document.body.classList.remove('timer-warning', 'timer-critical');
    if (remainingMs <= PACING.criticalThresholdMs) {
        countdownEl.classList.add('critical');
        document.body.classList.add('timer-critical');
    } else if (remainingMs <= PACING.panicThresholdMs) {
        countdownEl.classList.add('warning');
        document.body.classList.add('timer-warning');
    }
    if (lockProgressEl) {
        lockProgressEl.textContent = `lock ${Math.min(100, GameState.lockProgress)}%`;
    }
}

function updateLockUI() {
    if (lockProgressEl) {
        lockProgressEl.textContent = `lock ${Math.min(100, GameState.lockProgress)}%`;
    }
}

function pushUrgentMessage(author, text) {
    if (GameState.gameOver) return;
    addMessage(author, text, false, GameState.currentChannel, () => {});
    if (author !== 'slayr' && author !== 'system') {
        bumpMentionBadge('general');
    }
}

function startPanicEvents() {
    stopPanicEvents();
}

function stopPanicEvents() {
    if (GameState.panicEventTimer) {
        clearInterval(GameState.panicEventTimer);
        GameState.panicEventTimer = null;
    }
}

function triggerGameOver(title = 'COLUMBIA LOCKED THE MASTERS', subtitle = 'the upload froze. the heist failed. reset and try again.') {
    if (GameState.gameOver) return;
    GameState.gameOver = true;
    stopCountdownTimer();
    stopPanicEvents();
    stopFanMessageEngine();
    clearTypingPrompt();
    if (chatInput) {
        chatInput.setAttribute('readonly', 'true');
        chatInput.value = '';
    }
    if (sendBtn) {
        sendBtn.disabled = true;
    }
    if (endTitleEl) endTitleEl.textContent = title;
    if (endSubtitleEl) endSubtitleEl.textContent = subtitle;
    endScreen.classList.remove('hidden');
    endScreen.querySelector('.end-container').classList.add('game-over');
    showTransition(title.toLowerCase());
}

/* ---------- BOOT ---------- */
let booted = false;
function boot() {
    if (booted) return;
    booted = true;
    init();
}
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
} else {
    boot();
}
