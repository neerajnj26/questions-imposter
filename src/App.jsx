import React, { useState, useEffect } from 'react';
import { initializeApp } from 'firebase/app';
import { 
  getFirestore, 
  doc, 
  setDoc,
  serverTimestamp, 
  getDoc, 
  onSnapshot, 
  updateDoc 
} from 'firebase/firestore';
import { 
  getAuth, 
  signInAnonymously, 
  signInWithCustomToken, 
  onAuthStateChanged 
} from 'firebase/auth';
import { 
  Users, 
  Play, 
  Lock, 
  Eye, 
  EyeOff, 
  Send, 
  Vote, 
  Trophy, 
  RotateCcw, 
  Zap, 
  Sparkles, 
  HelpCircle, 
  CheckCircle2, 
  MessageSquare,
  Crown,
  Flame
} from 'lucide-react';

// --- Firebase Initialization ---
const firebaseConfig = {
  apiKey: "AIzaSyCNvWTIwNspNLRudKOtbZaVZzh9KGokX60",
  authDomain: "question-imposter-b9bf6.firebaseapp.com",
  projectId: "question-imposter-b9bf6",
  storageBucket: "question-imposter-b9bf6.firebasestorage.app",
  messagingSenderId: "520839855657",
  appId: "1:520839855657:web:1365d57c2b5156c77c6638"
};
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// --- Question pairs ---
const QUESTION_PAIRS = [
  {
    id: 1,
    majority: "What food would you eat with one hand at a picnic?",
    imposter: "What food would you pack for a bumpy bus ride?"
  },
  {
    id: 2,
    majority: "What topping improves a plain baked potato?",
    imposter: "What topping would you pile onto nachos?"
  },
  {
    id: 3,
    majority: "What dessert would you eat straight from the fridge?",
    imposter: "What dessert would you take to a picnic?"
  },
  {
    id: 4,
    majority: "What drink would you order after being out in the rain?",
    imposter: "What drink would you serve with a plate of cookies?"
  },
  {
    id: 5,
    majority: "What fruit would you bring to a potluck?",
    imposter: "What fruit would you eat without a knife or fork?"
  },
  {
    id: 6,
    majority: "What food would you buy at a carnival?",
    imposter: "What food would you choose as a reward after a long walk?"
  },
  {
    id: 7,
    majority: "What breakfast food would you eat for dinner?",
    imposter: "What breakfast food would you serve at a birthday brunch?"
  },
  {
    id: 8,
    majority: "What snack would you keep in your desk drawer?",
    imposter: "What snack would you bring to a quiet movie theater?"
  },
  {
    id: 9,
    majority: "What animal would make the strangest roommate?",
    imposter: "What animal would make the funniest alarm clock?"
  },
  {
    id: 10,
    majority: "What animal would you put in charge of guarding a picnic?",
    imposter: "What animal would you ask to pick the best picnic spot?"
  },
  {
    id: 11,
    majority: "What animal would you want on your hide-and-seek team?",
    imposter: "What animal would you send to find a lost sock?"
  },
  {
    id: 12,
    majority: "What animal would make a convincing librarian?",
    imposter: "What animal would make a convincing newsreader?"
  },
  {
    id: 13,
    majority: "What animal would make the best dance partner?",
    imposter: "What animal would put on the funniest talent show act?"
  },
  {
    id: 14,
    majority: "What animal would you cast as a superhero?",
    imposter: "What animal would you cast as a detective?"
  },
  {
    id: 15,
    majority: "What animal would look funniest in a tiny raincoat?",
    imposter: "What animal would look funniest carrying an umbrella?"
  },
  {
    id: 16,
    majority: "What animal would be best at a staring contest?",
    imposter: "What animal would make the most intimidating referee?"
  },
  {
    id: 17,
    majority: "What item would you grab to make a sign in a hurry?",
    imposter: "What item would you grab to keep score at a party?"
  },
  {
    id: 18,
    majority: "What kitchen item would you use as a drum?",
    imposter: "What kitchen item would you hold up as a pretend trophy?"
  },
  {
    id: 19,
    majority: "What thing from your desk would you use to hold a door open?",
    imposter: "What thing from your desk would you use to stop papers from blowing away?"
  },
  {
    id: 20,
    majority: "What would you grab to build the roof of a blanket fort?",
    imposter: "What would you grab to make an uncomfortable chair softer?"
  },
  {
    id: 21,
    majority: "What item would you take from the kitchen to water a plant?",
    imposter: "What item would you take from the kitchen to scoop ice?"
  },
  {
    id: 22,
    majority: "What would you wear to keep the sun out of your eyes?",
    imposter: "What would you wear if you had to leave home with messy hair?"
  },
  {
    id: 23,
    majority: "What item would you take from a desk to fix a torn drawing?",
    imposter: "What item would you take from a desk to hang a birthday card?"
  },
  {
    id: 24,
    majority: "What household object could double as a pretend trophy?",
    imposter: "What household object could double as a pretend microphone?"
  },
  {
    id: 25,
    majority: "Where would you wait indoors if you arrived an hour early?",
    imposter: "Where would you look for a seat after carrying a heavy bag?"
  },
  {
    id: 26,
    majority: "Where would you go to hear live music?",
    imposter: "Where would you go to meet a friend who loves to dance?"
  },
  {
    id: 27,
    majority: "Where would you take someone who loves people-watching?",
    imposter: "Where would you take someone who loves window-shopping?"
  },
  {
    id: 28,
    majority: "Where would you set a scene in which someone loses a shoe?",
    imposter: "Where would you set a scene in which everyone has wet socks?"
  },
  {
    id: 29,
    majority: "Where would you go for a quiet walk?",
    imposter: "Where would you go to test a new pair of walking shoes?"
  },
  {
    id: 30,
    majority: "Where would you go to buy a last-minute gift?",
    imposter: "Where would you go to escape a sudden downpour?"
  },
  {
    id: 31,
    majority: "Where would you take the funniest class photo?",
    imposter: "Where would you film a low-budget superhero scene?"
  },
  {
    id: 32,
    majority: "Where would you hide a note for someone at home?",
    imposter: "Where would you look for a snack someone had saved for later?"
  },
  {
    id: 33,
    majority: "How many hours would you spend building a blanket fort (1–10)?",
    imposter: "How many hours would you spend decorating a room for a surprise party (1–10)?"
  },
  {
    id: 34,
    majority: "From 1 to 10, how many pillows would you put on a guest bed?",
    imposter: "From 1 to 10, how many pillows would you use to block light under a door?"
  },
  {
    id: 35,
    majority: "From 1 to 10 minutes, how long would you spend choosing a song for karaoke?",
    imposter: "From 1 to 10 minutes, how long would you spend rehearsing the first line?"
  },
  {
    id: 36,
    majority: "From 1 to 10, how many chairs would you set out for a game night?",
    imposter: "From 1 to 10, how many chairs would you use to make a pretend train?"
  },
  {
    id: 37,
    majority: "From 1 to 10, how many crackers would you put on a snack plate for yourself?",
    imposter: "From 1 to 10, how many crackers would you trust yourself to stack without knocking them over?"
  },
  {
    id: 38,
    majority: "From 1 to 10 days, how long would you give yourself to decide on a costume?",
    imposter: "From 1 to 10 days, how long would you give yourself to learn a short dance?"
  },
  {
    id: 39,
    majority: "From 1 to 10, how many photos would you take on a walk through a new neighborhood?",
    imposter: "From 1 to 10, how many photos would you take before choosing one for a postcard?"
  },
  {
    id: 40,
    majority: "From 1 to 10 minutes, how much time would you give each team to build a tower out of cups?",
    imposter: "From 1 to 10 minutes, how much time would you give each team to invent a handshake?"
  },
  {
    id: 41,
    majority: "What’s a song you’re embarrassed to admit you like?",
    imposter: "What’s the worst song you ever heard at a party?"
  },
  {
    id: 42,
    majority: "What’s a common smell you secretly enjoy?",
    imposter: "What smell instantly ruins your mood?"
  },
  {
    id: 43,
    majority: "What's a terrible job you think you'd secretly enjoy?",
    imposter: "What's a good job you think you'd actually hate?"
  },
  {
    id: 44,
    majority: "What animal would you choose to reincarnate into to annoy people?",
    imposter: "What animal would you reincarnate into to make your life easy?"
  },
  {
    id: 45,
    majority: "What's a food you've never tried but really want to?",
    imposter: "What's a food you never want to try again?"
  },
  {
    id: 46,
    majority: "If aliens abducted you, why would they regret it?",
    imposter: "If aliens abducted you, why would they keep you?"
  },
  {
    id: 47,
    majority: "What’s something you love but others find annoying?",
    imposter: "What’s something you find annoying but others love?"
  },
  {
    id: 48,
    majority: "How many minutes after waking up before you check your phone?",
    imposter: "How many minutes before a deadline do you actually start working on it?"
  },
  {
    id: 49,
    majority: "How many days would you survive in a zombie apocalypse?",
    imposter: "How many episodes can you watch before you fall asleep on the couch?"
  },
  {
    id: 50,
    majority: "How many socks do you own that have lost their match?",
    imposter: "How many cables do you have at home that you have no idea what they connect to?"
  },
  {
    id: 51,
    majority: "How much money would convince you to shave your head right now?",
    imposter: "How much money would make you sing in front of strangers in the street?"
  },
  {
    id: 52,
    majority: "On a scale from 1 to 10, how dangerous would you be in a real fight?",
    imposter: "On a scale from 1 to 10, how good are you at telling when someone is lying to you?"
  },
  {
    id: 53,
    majority: "How many people would believe you if you said you went to the gym today?",
    imposter: "How many people would believe you if you said you read a book this month?"
  },
  {
    id: 54,
    majority: "How many movies have you started and never finished?",
    imposter: "How many books have you bought just to feel smart owning them?"
  },
  {
    id: 55,
    majority: "If your bed could talk, what would it say about you?",
    imposter: "If your fridge could talk, what would it say about you?"
  },
  {
    id: 56,
    majority: "What would be the worst safe word?",
    imposter: "What would be the worst password?"
  },
  {
    id: 57,
    majority: "If you had to seduce someone using only a fruit, which one would you pick?",
    imposter: "If you had to describe yourself using a fruit, which one would it be?"
  },
  {
    id: 58,
    majority: "What is something you can say to your partner but not to your pet?",
    imposter: "What is something you can say to your pet but not to your partner?"
  },
  {
    id: 59,
    majority: "Describe your ideal lover using only three adjectives.",
    imposter: "Describe your ideal pizza using only three adjectives."
  },
  {
    id: 60,
    majority: "What would be written on your tombstone if your ex wrote it?",
    imposter: "What would be written in your Google review if your ex wrote it?"
  },
  {
    id: 61,
    majority: "What would be a five-star Google review for the afterlife?",
    imposter: "What would be a five-star Google review for your hometown?"
  },
  {
    id: 62,
    majority: "What dish would you prepare to impress a vampire?",
    imposter: "What dish would you prepare to impress your partner's parents?"
  },
  {
    id: 63,
    majority: "What excuse would you use to leave an exorcism early?",
    imposter: "What excuse would you use to leave a family dinner early?"
  },
  {
    id: 64,
    majority: "What is the most suspicious item to find in a vampire's refrigerator?",
    imposter: "What is the most suspicious item to find in a vegan's refrigerator?"
  },
  {
    id: 65,
    majority: "If you had a pet dragon, what would you name it?",
    imposter: "If you had a pet snail, what would you name it?"
  },
  {
    id: 66,
    majority: "Which superhero would you invite to your birthday?",
    imposter: "Which villain would you invite to your birthday?"
  },
  {
    id: 67,
    majority: "What would you name your own ice cream flavor?",
    imposter: "What ice cream flavor should be illegal?"
  },
  {
    id: 68,
    majority: "Which vegetable would win a vegetable talent show?",
    imposter: "Which vegetable wouldn’t even make it to auditions?"
  },
  {
    id: 69,
    majority: "What animal would make the best school teacher?",
    imposter: "What animal would be a terrible school teacher?"
  },
  {
    id: 70,
    majority: "Which character from Friends has a personality most like yours?",
    imposter: "Which character from Friends would you absolutely not want to be stuck on a long car ride with?"
  },
  {
    id: 71,
    majority: "If Tom Hanks wasn't an actor, what job would he have?",
    imposter: "If Nicolas Cage wasn't an actor, what job would he have?"
  },
  {
    id: 72,
    majority: "You have to give an Oscar to an actor who has never won one. Who do you give it to?",
    imposter: "You have to take an Oscar away from someone who has won one. Who do you choose?"
  },
  {
    id: 73,
    majority: "You are a pirate captain in Pirates of the Caribbean. What is your pirate nickname?",
    imposter: "You are a pirate captain in Pirates of the Caribbean. What is the name of your cursed ship?"
  },
  {
    id: 74,
    majority: "What superpower would be most useful for your job?",
    imposter: "What superpower would cause the most chaos at your job?"
  },
  {
    id: 75,
    majority: "Describe your job using the title of a horror movie.",
    imposter: "Describe your job using the title of a family-friendly movie."
  },
  {
    id: 76,
    majority: "If you were the boss for a day, what one rule would you make?",
    imposter: "If you could eliminate one rule at your workplace, what would it be?"
  },
  {
    id: 77,
    majority: "What emoji perfectly sums up your job?",
    imposter: "What is your most-used emoji when communicating with colleagues?"
  },
  {
    id: 78,
    majority: "What is your professional spirit animal on a Monday morning?",
    imposter: "What is your professional spirit animal on a Friday afternoon?"
  }
];

export default function App() {
  // --- Auth State ---
  const [user, setUser] = useState(null);
  
  // --- Screen / Lobby Navigation State (Initialized from localStorage if available) ---
  const [roomCode, setRoomCode] = useState(() => localStorage.getItem('imposter_roomCode') || '');
  const [joinCode, setJoinCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [playerName, setPlayerName] = useState(() => localStorage.getItem('imposter_playerName') || '');
  const [playerId, setPlayerId] = useState(() => localStorage.getItem('imposter_playerId') || null);
  const [errorMsg, setErrorMsg] = useState('');
  const [gameState, setGameState] = useState('HOME');
  
  // --- Game Data State (Synced from Firestore) ---
  const [roomData, setRoomData] = useState(null);
  
  // --- Local UI States ---
  const [questionRevealed, setQuestionRevealed] = useState(false);
  const [myAnswer, setMyAnswer] = useState('');
  const [selectedVote, setSelectedVote] = useState('');

  // Sync state changes to localStorage so refreshes remember them
  useEffect(() => {
    if (roomCode) localStorage.setItem('imposter_roomCode', roomCode);
    else localStorage.removeItem('imposter_roomCode');
  }, [roomCode]);

  useEffect(() => {
    if (playerName) localStorage.setItem('imposter_playerName', playerName);
    else localStorage.removeItem('imposter_playerName');
  }, [playerName]);

  useEffect(() => {
    if (playerId) localStorage.setItem('imposter_playerId', playerId);
    else localStorage.removeItem('imposter_playerId');
  }, [playerId]);

  // 1. Firebase Auth Initializer
  useEffect(() => {
    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else {
          await signInAnonymously(auth);
        }
      } catch (err) {
        console.error("Auth initialization error:", err);
      }
    };
    initAuth();
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      if (u && !playerId) {
        setPlayerId(u.uid);
      }
    });
    return () => unsubscribe();
  }, []);

  // 2. Realtime Room Listener
  useEffect(() => {
    if (!roomCode || roomCode.length !== 4) return;

    const roomRef = doc(db, "rooms", roomCode.toUpperCase());

    const unsubscribe = onSnapshot(
      roomRef,
      (docSnap) => {
        if (docSnap.exists()) {
          const data = docSnap.data();
          setRoomData(data);
          setErrorMsg("");
          if (data.status) {
            setGameState(data.status);
          }
        } else {
          console.warn(`Room document ${roomCode} not found.`);
          setRoomData(null);
          setErrorMsg("Room closed or does not exist.");
          // Clear storage if room no longer exists
          localStorage.removeItem('imposter_roomCode');
        }
      },
      (err) => {
        console.error("Firestore Listener Error:", err);
      }
    );

    return () => unsubscribe();
  }, [roomCode]);

  const getRoomRef = (code) => {
    return doc(db, 'rooms', code.toUpperCase());
  };

  const isHost = roomData?.hostId === playerId;

  // Active players filter (ignoring those who left)
  const playersList = Array.isArray(roomData?.players) 
    ? roomData.players.filter(p => p && !p.hasLeft) 
    : [];

  // --- ACTIONS ---

  const handleCreateRoom = async () => {
    if (!playerName.trim()) {
      alert("Please enter your name!");
      return;
    }

    setLoading(true);

    try {
      let currentUser = auth.currentUser;
      if (!currentUser) {
        const userCred = await signInAnonymously(auth);
        currentUser = userCred.user;
      }

      if (!currentUser) {
        throw new Error("Authentication failed. Unable to obtain user ID.");
      }

      const hostId = currentUser.uid;
      setPlayerId(hostId);

      const generateCode = () => {
        const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
        let result = "";
        for (let i = 0; i < 4; i++) {
          result += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        return result;
      };

      const code = generateCode();
      const roomRef = doc(db, "rooms", code);
      
      await setDoc(roomRef, {
        code: code,
        hostId: hostId,
        status: "LOBBY",
        stage: "LOBBY",
        createdAt: serverTimestamp(),
        players: [
          {
            id: hostId,
            name: playerName.trim(),
            score: 0,
            isHost: true,
            isImposter: false,
            answer: "",
            votedFor: null,
            hasLeft: false,
          }
        ],
        currentRound: 0,
        totalRounds: 3,
        secretQuestion: "",
        imposterQuestion: "",
        imposterId: null,
        isAllImposterDecoy: false,
      });

      setRoomCode(code);
      setGameState("LOBBY");
    } catch (error) {
      console.error("Error creating room:", error);
      alert(`Failed to create room: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleJoinRoom = async () => {
    if (!playerName.trim()) {
      alert("Please enter your name!");
      return;
    }

    if (!joinCode || joinCode.trim().length !== 4) {
      alert("Please enter a valid 4-letter room code.");
      return;
    }

    setLoading(true);

    try {
      let currentUser = auth.currentUser;
      if (!currentUser) {
        const userCred = await signInAnonymously(auth);
        currentUser = userCred.user;
      }

      const currentId = currentUser.uid;
      setPlayerId(currentId);

      const code = joinCode.toUpperCase().trim();
      const roomRef = doc(db, "rooms", code);
      const roomSnap = await getDoc(roomRef);

      if (!roomSnap.exists()) {
        alert("Room not found! Check your 4-letter code.");
        setLoading(false);
        return;
      }

      const rData = roomSnap.data();

      if (rData.status !== "LOBBY") {
        alert("Game has already started!");
        setLoading(false);
        return;
      }

      const existingPlayers = Array.isArray(rData.players) ? rData.players : [];
      const alreadyInRoom = existingPlayers.some(p => p.id === currentId);
      const updatedPlayers = alreadyInRoom ? existingPlayers : [
        ...existingPlayers,
        {
          id: currentId,
          name: playerName.trim(),
          score: 0,
          isHost: false,
          isImposter: false,
          answer: "",
          votedFor: null,
          hasLeft: false,
        }
      ];

      await updateDoc(roomRef, {
        players: updatedPlayers
      });

      setRoomCode(code);
      setGameState("LOBBY");
    } catch (error) {
      console.error("Error joining room:", error);
      alert(`Failed to join room: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleStartNextRound = async () => {
    if (!roomData || !isHost) return;

    if (playersList.length < 3) {
      setErrorMsg("You need at least 3 active players to start the game!");
      return;
    }

    const randomPair = QUESTION_PAIRS[Math.floor(Math.random() * QUESTION_PAIRS.length)];
    const shuffledPlayerIds = [...playersList].map(p => p.id).sort(() => Math.random() - 0.5);
    const imposterIds = [shuffledPlayerIds[0]];

    await updateDoc(getRoomRef(roomCode), {
      status: 'GAME',
      stage: 'ANSWERING',
      currentRound: (roomData.currentRound || 0) + 1,
      questionPair: randomPair,
      isAllImposters: false,
      customQuestionsMap: {},
      imposterIds,
      answers: {},
      votes: {}
    });

    setMyAnswer('');
    setSelectedVote('');
    setQuestionRevealed(false);
  };

  const handleSubmitAnswer = async () => {
    if (!myAnswer.trim()) return;
    const roomRef = getRoomRef(roomCode);
    
    const updatedAnswers = {
      ...(roomData.answers || {}),
      [playerId]: myAnswer.trim()
    };

    await updateDoc(roomRef, {
      answers: updatedAnswers
    });
  };

  const handleAdvanceStage = async (nextStage) => {
    if (!isHost) return;
    await updateDoc(getRoomRef(roomCode), {
      stage: nextStage
    });
  };

  const handleVotePlayer = async (targetId) => {
    setSelectedVote(targetId);
    const roomRef = getRoomRef(roomCode);
    const updatedVotes = {
      ...(roomData.votes || {}),
      [playerId]: targetId
    };

    await updateDoc(roomRef, {
      votes: updatedVotes
    });
  };

  // --- Strict Majority Voting & Scoring Calculation Logic ---
  const handleCalculateResults = async () => {
    if (!isHost || !roomData) return;

    const votes = roomData.votes || {};
    const imposterIds = roomData.imposterIds || [];
    const activePlayers = playersList; 
    const totalPlayersCount = activePlayers.length;
    const isAllImposters = !!roomData.isAllImposters;
    const activePlayerIds = new Set(activePlayers.map(p => p.id));

    const voteCounts = {};
    activePlayers.forEach(p => voteCounts[p.id] = 0);
    
    Object.entries(votes).forEach(([voterId, targetId]) => {
      if (activePlayerIds.has(voterId) && voteCounts[targetId] !== undefined) {
        voteCounts[targetId] += 1;
      }
    });

    let maxVotes = 0;
    Object.values(voteCounts).forEach(count => {
      if (count > maxVotes) maxVotes = count;
    });

    const topVotedIds = Object.keys(voteCounts).filter(id => voteCounts[id] === maxVotes && maxVotes > 0);
    
    const majorityThreshold = Math.floor(totalPlayersCount / 2) + 1;
    const hasTrueMajority = maxVotes >= majorityThreshold && topVotedIds.length === 1;
    const votedOutId = hasTrueMajority ? topVotedIds[0] : null;
    const isImposterCaught = votedOutId ? imposterIds.includes(votedOutId) : false;

    const updatedPlayers = roomData.players.map(p => {
      if (p.hasLeft) return p;

      const isImposter = imposterIds.includes(p.id);
      let newScore = p.score || 0;

      if (isAllImposters) {
        if (votedOutId && !imposterIds.includes(votedOutId)) {
          if (isImposter) newScore += 3;
        } else if (!votedOutId) {
          if (isImposter) newScore += 3;
        }
      } else {
        if (isImposterCaught) {
          if (!isImposter) {
            newScore += 1;
          }
        } else {
          if (isImposter) {
            newScore += 3;
          }
        }
      }

      return {
        ...p,
        score: newScore
      };
    });

    await updateDoc(getRoomRef(roomCode), {
      players: updatedPlayers,
      stage: 'RESULTS',
      votingOutcome: {
        votedOutId,
        hasTrueMajority,
        isImposterCaught
      }
    });
  };

  const handleLeaveRoom = async () => {
    if (roomCode && playerId && roomData) {
      try {
        const roomRef = getRoomRef(roomCode);
        const fullPlayers = Array.isArray(roomData.players) ? roomData.players : [];
        const updatedPlayers = fullPlayers.map(p => 
          p.id === playerId ? { ...p, hasLeft: true } : p
        );

        await updateDoc(roomRef, {
          players: updatedPlayers
        });
      } catch (err) {
        console.error("Error leaving room:", err);
      }
    }

    // Clear local storage on explicit exit
    localStorage.removeItem('imposter_roomCode');
    localStorage.removeItem('imposter_playerName');

    setRoomCode('');
    setJoinCode('');
    setRoomData(null);
    setGameState('HOME');
  };

  // --- RENDER LOGIC ---
  const isImposter = roomData?.imposterIds?.includes(playerId);
  
  let myQuestion = "";
  if (roomData?.isAllImposters) {
    myQuestion = roomData?.customQuestionsMap?.[playerId] || roomData?.questionPair?.imposter;
  } else if (isImposter) {
    myQuestion = roomData?.questionPair?.imposter;
  } else {
    myQuestion = roomData?.questionPair?.majority;
  }

  const activePlayerIds = new Set(playersList.map(p => p.id));
  const validVotes = Object.entries(roomData?.votes || {}).filter(([id]) => activePlayerIds.has(id));
  const totalVotesCount = validVotes.length;
  const allVotesIn = totalVotesCount >= playersList.length && playersList.length > 0;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans flex flex-col items-center justify-between p-4 sm:p-6 select-none">
      
      {/* Background Glows */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-purple-600/25 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-pink-600/25 rounded-full blur-3xl"></div>
      </div>

      <div className="relative z-10 w-full max-w-md mx-auto flex-1 flex flex-col">

        {/* HEADER BRANDING */}
        <header className="text-center py-4 mb-2 flex flex-col items-center">
          <div className="flex items-center gap-2 mb-1">
            <span className="p-2 bg-gradient-to-tr from-pink-500 to-violet-600 rounded-xl shadow-lg shadow-pink-500/30">
              <Zap className="w-6 h-6 text-white animate-pulse" />
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight bg-gradient-to-r from-pink-400 via-purple-300 to-cyan-400 bg-clip-text text-transparent">
              IMPOSTER PARTY
            </h1>
          </div>
          <p className="text-xs text-slate-400 font-medium">Find the liar. Answer the unthinkable.</p>

          {roomCode && roomData && (
            <div className="mt-4 flex items-center justify-between w-full bg-slate-900/80 backdrop-blur-md border border-slate-800 px-4 py-2 rounded-2xl shadow-inner">
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-400 uppercase tracking-widest font-semibold">ROOM:</span>
                <span className="font-mono font-bold text-lg text-cyan-400 tracking-wider">{roomCode}</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs bg-slate-800 text-slate-300 px-2.5 py-1 rounded-full font-medium flex items-center gap-1.5 border border-slate-700">
                  <Users className="w-3.5 h-3.5 text-pink-400" />
                  {playersList.length}
                </span>
                <button 
                  onClick={handleLeaveRoom}
                  className="text-xs text-rose-400 hover:text-rose-300 font-semibold px-2 py-1 rounded-lg hover:bg-rose-500/10 transition"
                >
                  Exit
                </button>
              </div>
            </div>
          )}
        </header>

        {errorMsg && (
          <div className="mb-4 p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-rose-300 text-sm text-center flex items-center justify-between">
            <span>{errorMsg}</span>
            <button onClick={() => setErrorMsg('')} className="text-rose-400 text-xs ml-2 font-bold">✕</button>
          </div>
        )}

        {/* HOME / ENTRY FORM */}
        {gameState === 'HOME' && !roomCode && (
          <div className="bg-slate-900/90 backdrop-blur-xl border border-slate-800/80 rounded-3xl p-6 shadow-2xl space-y-6 my-auto">
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">Your Display Name</label>
                <input
                  type="text"
                  placeholder="e.g. PartyAnimal99"
                  value={playerName}
                  onChange={(e) => setPlayerName(e.target.value)}
                  maxLength={15}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-pink-500 focus:ring-1 focus:ring-pink-500 rounded-2xl px-4 py-3 text-white placeholder-slate-600 outline-none transition font-medium"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 pt-2">
                <button
                  onClick={handleCreateRoom}
                  disabled={loading}
                  className="w-full bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white font-bold py-3.5 px-4 rounded-2xl shadow-lg shadow-pink-500/25 active:scale-[0.98] transition flex items-center justify-center gap-2"
                >
                  <Sparkles className="w-5 h-5" />
                  {loading ? "Creating..." : "Create New Room (Host)"}
                </button>
              </div>

              <div className="relative flex py-2 items-center">
                <div className="flex-grow border-t border-slate-800"></div>
                <span className="flex-shrink mx-4 text-xs text-slate-500 uppercase tracking-widest font-semibold">Or Join Room</span>
                <div className="flex-grow border-t border-slate-800"></div>
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="4-LETTER CODE"
                  value={joinCode}
                  onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                  maxLength={4}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 rounded-2xl px-4 py-3 text-cyan-400 font-mono font-bold tracking-widest placeholder-slate-600 outline-none text-center transition"
                />
                <button
                  onClick={handleJoinRoom}
                  disabled={loading}
                  className="bg-cyan-500 hover:bg-cyan-600 text-slate-950 font-bold px-6 py-3 rounded-2xl shadow-lg shadow-cyan-500/20 active:scale-[0.98] transition flex items-center justify-center"
                >
                  Join
                </button>
              </div>
            </div>

            <div className="p-4 bg-slate-950/60 border border-slate-800/60 rounded-2xl text-xs text-slate-400 space-y-2">
              <div className="font-semibold text-slate-200 flex items-center gap-1.5">
                <HelpCircle className="w-4 h-4 text-purple-400" /> How to Play:
              </div>
              <p>Everyone receives a secret question. One player gets a different question, and the group debates who the imposter is.</p>
            </div>
          </div>
        )}

        {/* LOBBY VIEW */}
        {gameState === 'LOBBY' && roomData && (
          <div className="bg-slate-900/90 backdrop-blur-xl border border-slate-800/80 rounded-3xl p-6 shadow-2xl space-y-6 my-auto flex-1 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  <Users className="w-5 h-5 text-cyan-400" />
                  Party Lobby
                </h2>
                <span className="text-xs text-slate-400">{playersList.length} Connected</span>
              </div>

              <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                {playersList.map((p) => (
                  <div key={p.id} className="flex items-center justify-between p-3 bg-slate-950/70 border border-slate-800/60 rounded-2xl">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-purple-500 to-pink-500 flex items-center justify-center font-bold text-xs text-white shadow">
                        {p.name.charAt(0).toUpperCase()}
                      </div>
                      <span className="font-semibold text-sm text-slate-200">
                        {p.name} {p.id === playerId && "(You)"}
                      </span>
                    </div>
                    {p.isHost && (
                      <span className="text-[10px] bg-amber-500/20 text-amber-300 font-bold px-2 py-0.5 rounded-full border border-amber-500/30 flex items-center gap-1">
                        <Crown className="w-3 h-3" /> HOST
                      </span>
                    )}
                  </div>
                ))}
              </div>

              <div className="p-3.5 bg-purple-950/30 border border-purple-500/30 rounded-2xl text-xs text-purple-300 flex items-center gap-2">
                <Flame className="w-5 h-5 text-pink-400 flex-shrink-0" />
                <span>Each round has exactly one imposter.</span>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-800">
              {isHost ? (
                <button
                  onClick={handleStartNextRound}
                  disabled={playersList.length < 3}
                  className={`w-full py-4 rounded-2xl font-bold text-base shadow-xl flex items-center justify-center gap-2 transition ${
                    playersList.length >= 3
                      ? 'bg-gradient-to-r from-emerald-400 to-teal-500 hover:from-emerald-500 hover:to-teal-600 text-slate-950 shadow-emerald-500/20 active:scale-[0.98]'
                      : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                  }`}
                >
                  <Play className="w-5 h-5 fill-current" />
                  {playersList.length >= 3 ? "Start Game" : "Need at least 3 players"}
                </button>
              ) : (
                <div className="text-center text-slate-400 text-sm py-3 animate-pulse font-medium">
                  Waiting for host to start the game...
                </div>
              )}
            </div>
          </div>
        )}

        {/* ANSWERING STAGE */}
        {gameState === 'GAME' && roomData?.stage === 'ANSWERING' && (
          <div className="space-y-4 my-auto">
            <div className="bg-slate-900/90 backdrop-blur-xl border border-slate-800/80 rounded-3xl p-6 shadow-2xl relative overflow-hidden">
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-bold uppercase tracking-wider text-purple-400 flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5" /> Secret Question
                </span>
                <button
                  onClick={() => setQuestionRevealed(!questionRevealed)}
                  className="flex items-center gap-1.5 text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold px-3 py-1.5 rounded-xl border border-slate-700 transition"
                >
                  {questionRevealed ? <EyeOff className="w-4 h-4 text-pink-400" /> : <Eye className="w-4 h-4 text-cyan-400" />}
                  {questionRevealed ? "Hide Screen" : "Tap to Peek"}
                </button>
              </div>

              {questionRevealed ? (
                <div className="space-y-4 animate-fadeIn">
                  <div className="p-4 bg-slate-950/90 border border-slate-800 rounded-2xl">
                    <p className="text-base sm:text-lg font-bold text-white leading-snug">
                      "{myQuestion}"
                    </p>
                  </div>
                </div>
              ) : (
                <div 
                  onClick={() => setQuestionRevealed(true)}
                  className="h-32 bg-slate-950/60 border border-dashed border-slate-800 rounded-2xl flex flex-col items-center justify-center cursor-pointer hover:border-purple-500/50 transition group"
                >
                  <Eye className="w-8 h-8 text-slate-600 group-hover:text-purple-400 mb-2 transition" />
                  <span className="text-xs text-slate-400 group-hover:text-slate-200 font-semibold">Tap to view your private question</span>
                </div>
              )}
            </div>

            <div className="bg-slate-900/90 backdrop-blur-xl border border-slate-800/80 rounded-3xl p-6 shadow-2xl space-y-4">
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">
                Your Answer
              </label>

              {roomData.answers?.[playerId] ? (
                <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl text-emerald-300 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                    <span className="font-semibold text-sm">Submitted: "{roomData.answers[playerId]}"</span>
                  </div>
                  <button 
                    onClick={() => {
                      const updated = {...roomData.answers};
                      delete updated[playerId];
                      updateDoc(getRoomRef(roomCode), { answers: updated });
                    }}
                    className="text-xs text-slate-400 hover:text-white underline"
                  >
                    Edit
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  <textarea
                    rows={3}
                    placeholder="Type your funny or sneaky answer here..."
                    value={myAnswer}
                    onChange={(e) => setMyAnswer(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 focus:border-purple-500 focus:ring-1 focus:ring-purple-500 rounded-2xl p-4 text-white placeholder-slate-600 outline-none transition text-sm resize-none"
                  />
                  <button
                    onClick={handleSubmitAnswer}
                    disabled={!myAnswer.trim()}
                    className={`w-full py-3.5 rounded-2xl font-bold text-sm shadow-lg flex items-center justify-center gap-2 transition ${
                      myAnswer.trim()
                        ? 'bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white shadow-purple-500/25 active:scale-[0.98]'
                        : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                    }`}
                  >
                    <Send className="w-4 h-4" />
                    Lock In Answer
                  </button>
                </div>
              )}

              <div className="pt-2 border-t border-slate-800/80">
                <div className="flex justify-between items-center text-xs text-slate-400 mb-2 font-medium">
                  <span>Submitted Status</span>
                  <span>
                    {Object.keys(roomData.answers || {}).filter(id => activePlayerIds.has(id)).length} / {playersList.length} Players
                  </span>
                </div>
                
                <div className="flex flex-wrap gap-1.5">
                  {playersList.map(p => {
                    const hasSubmitted = !!roomData.answers?.[p.id];
                    return (
                      <span 
                        key={p.id}
                        className={`text-[11px] px-2.5 py-1 rounded-xl font-medium flex items-center gap-1 border ${
                          hasSubmitted 
                            ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-300' 
                            : 'bg-slate-950/40 border-slate-800 text-slate-500'
                        }`}
                      >
                        {hasSubmitted ? '✓' : '…'} {p.name}
                      </span>
                    );
                  })}
                </div>
              </div>

              {isHost && (
                <div className="pt-3 border-t border-slate-800">
                  <button
                    onClick={() => handleAdvanceStage('REVEALING_ANSWERS')}
                    className="w-full bg-cyan-500 hover:bg-cyan-600 text-slate-950 font-bold py-3 rounded-2xl text-xs uppercase tracking-wider shadow-lg shadow-cyan-500/20 transition"
                  >
                    Reveal Answers Aloud →
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* REVEALING ANSWERS STAGE */}
        {gameState === 'GAME' && roomData?.stage === 'REVEALING_ANSWERS' && (
          <div className="bg-slate-900/90 backdrop-blur-xl border border-slate-800/80 rounded-3xl p-6 shadow-2xl space-y-6 my-auto flex-1 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="text-center space-y-1">
                <span className="text-xs font-bold uppercase tracking-wider text-pink-400">Phase 2</span>
                <h2 className="text-xl font-extrabold text-white">The Answers Revealed</h2>
                <p className="text-xs text-slate-400">Read these answers out loud to the group!</p>
              </div>

              <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
                {playersList.map((p) => {
                  const ans = roomData.answers?.[p.id];
                  return (
                    <div key={p.id} className="p-4 bg-slate-950 border border-slate-800 rounded-2xl space-y-1">
                      <div className="flex items-center justify-between text-xs text-slate-400 font-semibold">
                        <span>{p.name}</span>
                      </div>
                      <p className="text-base font-bold text-white leading-relaxed">
                        {ans ? `"${ans}"` : <span className="italic text-slate-600 font-normal">No answer submitted</span>}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            {isHost ? (
              <button
                onClick={() => handleAdvanceStage('DEBATE')}
                className="w-full bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white font-bold py-3.5 px-4 rounded-2xl shadow-lg shadow-pink-500/25 transition"
              >
                Reveal Majority Question & Debate →
              </button>
            ) : (
              <div className="text-center text-xs text-slate-400 animate-pulse font-medium py-2">
                Waiting for host to reveal the real question...
              </div>
            )}
          </div>
        )}

        {/* DEBATE STAGE */}
        {gameState === 'GAME' && roomData?.stage === 'DEBATE' && (
          <div className="bg-slate-900/90 backdrop-blur-xl border border-slate-800/80 rounded-3xl p-6 shadow-2xl space-y-6 my-auto flex-1 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="text-center space-y-1">
                <span className="text-xs font-bold uppercase tracking-wider text-cyan-400">Phase 3</span>
                <h2 className="text-xl font-extrabold text-white flex items-center justify-center gap-2">
                  <MessageSquare className="w-5 h-5 text-cyan-400" />
                  The Main Question
                </h2>
                <p className="text-xs text-slate-400">This was the question sent out this round!</p>
              </div>

              <div className="p-5 bg-gradient-to-tr from-purple-950/80 to-slate-950 border border-purple-500/40 rounded-2xl shadow-inner text-center space-y-2">
                <p className="text-lg sm:text-xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-300 via-pink-300 to-cyan-300">
                  "{roomData.questionPair?.majority}"
                </p>
              </div>

              <div className="p-4 bg-slate-950/80 border border-slate-800 rounded-2xl text-xs text-slate-300 space-y-2">
                <span className="font-bold text-pink-400 block uppercase tracking-wider">Time to Discuss & Accuse!</span>
                <p>Look at everyone's answers again. Whose answer sounds slightly off, overly creative, or totally unrelated?</p>
              </div>
            </div>

            {isHost ? (
              <button
                onClick={() => handleAdvanceStage('VOTING')}
                className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-bold py-3.5 px-4 rounded-2xl shadow-lg shadow-purple-500/25 transition flex items-center justify-center gap-2"
              >
                <Vote className="w-5 h-5" />
                Proceed to Voting Phase →
              </button>
            ) : (
              <div className="text-center text-xs text-slate-400 animate-pulse font-medium py-2">
                Discuss with the group! Host will open voting shortly...
              </div>
            )}
          </div>
        )}

        {/* VOTING STAGE */}
        {gameState === 'GAME' && roomData?.stage === 'VOTING' && (
          <div className="bg-slate-900/90 backdrop-blur-xl border border-slate-800/80 rounded-3xl p-6 shadow-2xl space-y-6 my-auto flex-1 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="text-center space-y-1">
                <span className="text-xs font-bold uppercase tracking-wider text-pink-400">Final Vote</span>
                <h2 className="text-xl font-extrabold text-white">Who is an Imposter?</h2>
                <p className="text-xs text-slate-400">Cast your vote. A strict majority is required to catch the liar!</p>
              </div>

              <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                {playersList.map((p) => {
                  const isSelected = selectedVote === p.id;
                  return (
                    <button
                      key={p.id}
                      onClick={() => handleVotePlayer(p.id)}
                      className={`w-full p-3.5 rounded-2xl border font-bold text-sm flex items-center justify-between transition ${
                        isSelected
                          ? 'bg-pink-500 text-white border-pink-400 shadow-lg shadow-pink-500/30 scale-[1.01]'
                          : 'bg-slate-950 border-slate-800 text-slate-200 hover:border-slate-700'
                      }`}
                    >
                      <span>{p.name} {p.id === playerId && "(You)"}</span>
                      {isSelected && <CheckCircle2 className="w-5 h-5" />}
                    </button>
                  );
                })}
              </div>

              <div className="text-xs text-slate-400 text-center font-medium pt-2">
                Votes Submitted: {totalVotesCount} / {playersList.length}
              </div>
            </div>

            {isHost ? (
              <button
                onClick={handleCalculateResults}
                disabled={!allVotesIn}
                className={`w-full py-4 rounded-2xl font-bold text-sm shadow-xl flex items-center justify-center gap-2 transition ${
                  allVotesIn
                    ? 'bg-gradient-to-r from-emerald-400 to-teal-500 hover:from-emerald-500 hover:to-teal-600 text-slate-950 shadow-emerald-500/20 active:scale-[0.98]'
                    : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                }`}
              >
                <Trophy className="w-5 h-5" />
                {allVotesIn ? "Reveal Results & Calculate Scores" : `Waiting for all votes (${totalVotesCount}/${playersList.length})`}
              </button>
            ) : (
              <div className="text-center text-xs text-slate-400 animate-pulse font-medium py-2">
                {allVotesIn ? "All votes locked in! Waiting for host..." : `Waiting for everyone to vote (${totalVotesCount}/${playersList.length})...`}
              </div>
            )}
          </div>
        )}

        {/* RESULTS STAGE */}
        {gameState === 'GAME' && roomData?.stage === 'RESULTS' && (
          <div className="bg-slate-900/90 backdrop-blur-xl border border-slate-800/80 rounded-3xl p-6 shadow-2xl space-y-6 my-auto">
            <div className="text-center space-y-1">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">Round Over</span>
              <h2 className="text-2xl font-extrabold text-white">The Reveal</h2>
            </div>

            {/* Voting Consensus Outcome Banner */}
            <div className={`p-4 rounded-2xl border text-center space-y-1 ${
              roomData.votingOutcome?.isImposterCaught 
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300' 
                : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
            }`}>
              <span className="text-xs font-extrabold uppercase tracking-widest block">
                {roomData.votingOutcome?.isImposterCaught ? "🎉 PLAYERS WIN THE ROUND!" : "🚨 IMPOSTER ESCAPED THE MAJORITY!"}
              </span>
              <p className="text-xs text-slate-300">
                {roomData.votingOutcome?.isImposterCaught 
                  ? "A strict majority successfully targeted the imposter." 
                  : "Majority consensus failed or targeted an innocent player. The imposter scores!"}
              </p>
            </div>

            <div className="space-y-3">
              <div className="p-4 bg-pink-500/10 border border-pink-500/30 rounded-2xl space-y-2 text-center">
                <span className="text-xs font-bold uppercase tracking-widest text-pink-400 block">
                  {roomData.isAllImposters ? "EVERYONE WAS AN IMPOSTER! 😱" : "The True Imposter(s):"}
                </span>
                <div className="flex flex-wrap items-center justify-center gap-2">
                  {roomData.imposterIds?.map(impId => {
                    const impPlayer = roomData.players?.find(p => p.id === impId);
                    return (
                      <span key={impId} className="text-base sm:text-lg font-black text-white bg-pink-500/30 px-3 py-1 rounded-xl border border-pink-400/50">
                        🚨 {impPlayer?.name || "Unknown"}
                      </span>
                    );
                  })}
                </div>
              </div>

              <div className="p-4 bg-slate-950 border border-slate-800 rounded-2xl text-center space-y-1">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  {roomData.isAllImposters ? "Individual secret questions were:" : "The Imposter Question Was:"}
                </span>
                {roomData.isAllImposters ? (
                  <div className="space-y-1 pt-1 text-xs text-left">
                    {roomData.players?.map(p => (
                      <div key={p.id} className="text-slate-300 font-medium border-b border-slate-900 pb-1">
                        <strong className="text-purple-400">{p.name}:</strong> "{roomData.customQuestionsMap?.[p.id]}"
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm font-bold text-purple-300 italic">
                    "{roomData.questionPair?.imposter}"
                  </p>
                )}
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Trophy className="w-4 h-4 text-amber-400" /> Leaderboard
                </h3>
                <span className="text-xs text-slate-400">Total Points</span>
              </div>

              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {[...playersList]
                  .sort((a, b) => (b.score || 0) - (a.score || 0))
                  .map((p, index) => (
                    <div 
                      key={p.id} 
                      className={`flex items-center justify-between p-3 rounded-2xl border ${
                        index === 0 
                          ? 'bg-amber-500/10 border-amber-500/30 text-amber-200' 
                          : 'bg-slate-950 border-slate-800 text-slate-300'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span className={`w-6 text-center font-extrabold text-xs ${index === 0 ? 'text-amber-400' : 'text-slate-500'}`}>
                          #{index + 1}
                        </span>
                        <span className="font-semibold text-sm">
                          {p.name} {p.id === playerId && "(You)"}
                        </span>
                      </div>
                      <span className="font-mono font-bold text-sm bg-slate-900 px-3 py-1 rounded-xl border border-slate-800">
                        {p.score || 0} pts
                      </span>
                    </div>
                  ))}
              </div>
            </div>

            {isHost ? (
              <button
                onClick={handleStartNextRound}
                className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-700 text-white font-bold py-4 rounded-2xl shadow-xl shadow-purple-500/25 active:scale-[0.98] transition flex items-center justify-center gap-2 text-base"
              >
                <RotateCcw className="w-5 h-5" />
                Play Next Round
              </button>
            ) : (
              <div className="text-center text-xs text-slate-400 animate-pulse font-medium py-2">
                Waiting for host to start the next round...
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
}