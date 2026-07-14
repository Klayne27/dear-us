import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Webcam from "react-webcam";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import {
  ArrowLeft,
  Camera,
  Copy,
  Share2,
  Users,
  VideoOff,
  Columns2,
  Rows3,
  Maximize,
  Minimize,
} from "lucide-react";
import PageHeader from "../components/common/PageHeader.jsx";
import StripEditor from "../components/booth/StripEditor.jsx";
import {
  CountdownOverlay,
  FlashOverlay,
  FilterBar,
  ShotProgress,
  captureFrame,
  sleep,
  VIDEO_CONSTRAINTS,
  PHOTOS_PER_SESSION,
} from "../components/booth/CameraBooth.jsx";
import { useSocket } from "../context/SocketContext.jsx";
import { useAuthStore } from "../stores/authStore.js";
import { filterCss } from "../components/booth/filters.js";
import { useUsers } from "../hooks/useUsers.js";

const ICE_SERVERS = [{ urls: "stun:stun.l.google.com:19302" }];

const ZOOM_LEVELS = [1, 2, 3];

const BoothRoom = () => {
  const { code } = useParams();
  const navigate = useNavigate();
  const socket = useSocket();
  const user = useAuthStore((s) => s.user);
  const { data: users } = useUsers();

  const [phase, setPhase] = useState("joining"); // joining | waiting | live | pickLayout | editor | error
  const [errorMsg, setErrorMsg] = useState("");
  const [role, setRole] = useState(null);
  const [peerName, setPeerName] = useState(null);
  const [camReady, setCamReady] = useState(false);
  const [camError, setCamError] = useState(false);
  const [filter, setFilter] = useState("original");
  const [count, setCount] = useState(null);
  const [flash, setFlash] = useState(false);
  const [running, setRunning] = useState(false);
  const [myShots, setMyShots] = useState([]);
  const [partnerShots, setPartnerShots] = useState([]);
  const [editorConfig, setEditorConfig] = useState(null); // { photos, columns }
  const [zoom, setZoom] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const zoomRef = useRef(1);
  zoomRef.current = zoom;
  const containerRef = useRef(null);

  const webcamRef = useRef(null);
  const remoteVideoRef = useRef(null);
  const pcRef = useRef(null);
  const roleRef = useRef(null);
  const myShotsRef = useRef([]);
  const partnerShotsRef = useRef([]);
  const filterRef = useRef("original");
  filterRef.current = filter;

  const inviteUrl = `${window.location.origin}/booth/${code}`;
  const isHost = role === "host";
  const otherUser = users?.find((u) => u._id !== user._id);

  // CSS-state fullscreen (a `fixed inset-0` overlay) so it works on iOS Safari,
  // which lacks the element Fullscreen API; native fullscreen is also used when
  // available to hide the browser chrome.
  useEffect(() => {
    const onFsChange = () => { if (!document.fullscreenElement) setIsFullscreen(false); };
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  const enterFullscreen = () => {
    setIsFullscreen(true);
    containerRef.current?.requestFullscreen?.().catch(() => {});
  };

  const exitFullscreen = () => {
    setIsFullscreen(false);
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  };

  const toggleFullscreen = () => (isFullscreen ? exitFullscreen() : enterFullscreen());

  const teardownPeer = () => {
    pcRef.current?.close();
    pcRef.current = null;
    if (remoteVideoRef.current) remoteVideoRef.current.srcObject = null;
  };

  const createPeer = () => {
    if (pcRef.current) return pcRef.current;
    const pc = new RTCPeerConnection({ iceServers: ICE_SERVERS });
    pcRef.current = pc;
    const stream = webcamRef.current?.stream;
    stream?.getTracks().forEach((t) => pc.addTrack(t, stream));
    pc.onicecandidate = (e) => {
      if (e.candidate) socket?.emit("booth:signal", { candidate: e.candidate });
    };
    pc.ontrack = (e) => {
      if (remoteVideoRef.current) remoteVideoRef.current.srcObject = e.streams[0];
    };
    return pc;
  };

  const startOffer = async () => {
    const pc = createPeer();
    const offer = await pc.createOffer({ offerToReceiveVideo: true });
    await pc.setLocalDescription(offer);
    socket?.emit("booth:signal", { sdp: offer });
  };

  // one shared countdown round — fires on BOTH clients from the same socket event
  const runRound = async (round) => {
    if (!webcamRef.current?.video) return;
    setRunning(true);
    for (const c of [3, 2, 1]) {
      setCount(c);
      await sleep(850);
    }
    setCount(null);
    setFlash(true);
    const raw = captureFrame(webcamRef.current.video, 640, zoomRef.current);
    myShotsRef.current = [...myShotsRef.current];
    myShotsRef.current[round - 1] = raw;
    setMyShots([...myShotsRef.current]);
    socket?.emit("booth:photo", { round, photo: raw });
    await sleep(160);
    setFlash(false);
    if (roleRef.current === "host") {
      if (round < PHOTOS_PER_SESSION) {
        await sleep(1100);
        socket?.emit("booth:start", { round: round + 1 });
      }
    }
    if (round >= PHOTOS_PER_SESSION) setRunning(false);
  };

  // move to layout choice once all 8 photos exist
  useEffect(() => {
    const mine = myShots.filter(Boolean).length;
    const theirs = partnerShots.filter(Boolean).length;
    if (
      mine === PHOTOS_PER_SESSION &&
      theirs === PHOTOS_PER_SESSION &&
      phase === "live"
    ) {
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
      setPhase("pickLayout");
    }
  }, [myShots, partnerShots, phase]);

  useEffect(() => {
    if (!socket || !code) return undefined;

    socket.emit("booth:join", { code, name: user?.name }, (res) => {
      if (res?.error) {
        setErrorMsg(res.error);
        setPhase("error");
        return;
      }
      setRole(res.role);
      roleRef.current = res.role;
      setPeerName(res.peerName);
      setPhase(res.peerPresent ? "live" : "waiting");
    });

    const onPeerJoined = ({ name }) => {
      setPeerName(name);
      setPhase("live");
      toast(`${name} joined the booth`, { icon: "📸" });
      // host initiates the WebRTC offer once the guest is in
      if (roleRef.current === "host") setTimeout(() => startOffer().catch(() => {}), 800);
    };

    const onSignal = async ({ sdp, candidate }) => {
      const pc = createPeer();
      try {
        if (sdp) {
          await pc.setRemoteDescription(new RTCSessionDescription(sdp));
          if (sdp.type === "offer") {
            const answer = await pc.createAnswer();
            await pc.setLocalDescription(answer);
            socket.emit("booth:signal", { sdp: answer });
          }
        } else if (candidate) {
          await pc.addIceCandidate(new RTCIceCandidate(candidate));
        }
      } catch {
        /* ignore glare/timing errors */
      }
    };

    const onCountdown = ({ round }) => runRound(round || 1);

    const onPhoto = ({ round, photo }) => {
      partnerShotsRef.current = [...partnerShotsRef.current];
      partnerShotsRef.current[round - 1] = photo;
      setPartnerShots([...partnerShotsRef.current]);
    };

    const onPeerLeft = () => {
      toast("Your partner left the booth");
      setPeerName(null);
      teardownPeer();
      setPhase((p) => (p === "editor" || p === "pickLayout" ? p : "waiting"));
    };

    socket.on("booth:peer-joined", onPeerJoined);
    socket.on("booth:signal", onSignal);
    socket.on("booth:countdown", onCountdown);
    socket.on("booth:photo", onPhoto);
    socket.on("booth:peer-left", onPeerLeft);

    return () => {
      socket.emit("booth:leave");
      socket.off("booth:peer-joined", onPeerJoined);
      socket.off("booth:signal", onSignal);
      socket.off("booth:countdown", onCountdown);
      socket.off("booth:photo", onPhoto);
      socket.off("booth:peer-left", onPeerLeft);
      teardownPeer();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [socket, code]);

  const copyInvite = async () => {
    try {
      await navigator.clipboard.writeText(inviteUrl);
      toast.success("Invite link copied 💌");
    } catch {
      toast(inviteUrl);
    }
  };

  const shareInvite = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: "Join our photo booth!", url: inviteUrl });
      } catch {
        /* cancelled */
      }
    } else {
      copyInvite();
    }
  };

  const openEditor = (layoutKey) => {
    const mine = myShotsRef.current.map((raw) => ({ raw, filter: filterRef.current }));
    const theirs = partnerShotsRef.current.map((raw) => ({ raw, filter: "original" }));
    // host's photos on the left / first — same order on both screens
    const [left, right] = roleRef.current === "host" ? [mine, theirs] : [theirs, mine];
    let photos;
    let columns;
    if (layoutKey === "paired") {
      columns = 2;
      photos = [];
      for (let i = 0; i < PHOTOS_PER_SESSION; i += 1) photos.push(left[i], right[i]);
    } else {
      columns = 1;
      photos = [];
      for (let i = 0; i < PHOTOS_PER_SESSION; i += 1) photos.push(left[i], right[i]);
    }
    setEditorConfig({ photos, columns });
    setPhase("editor");
  };

  if (phase === "error") {
    return (
      <div className="page-container">
        <PageHeader title="Shared Booth" subtitle={`Room ${code}`} />
        <div className="card-cosmic p-8 flex flex-col items-center gap-3 text-center">
          <Users className="w-10 h-10 text-danger" />
          <p className="font-medium">{errorMsg || "Couldn't join this booth"}</p>
          <button className="btn-secondary mt-2" onClick={() => navigate("/booth")}>
            Back to booth
          </button>
        </div>
      </div>
    );
  }

  if (phase === "editor" && editorConfig) {
    return (
      <div className="page-container">
        <StripEditor
          photos={editorConfig.photos}
          columns={editorConfig.columns}
          isShared
          onBack={() => setPhase("pickLayout")}
          onSaved={() => navigate("/booth")}
        />
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="flex items-center gap-2 mb-4">
        <button
          onClick={() => navigate("/booth")}
          aria-label="Leave booth"
          className="icon-btn"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="font-display text-xl">Shared Booth</h1>
          <p className="text-xs text-content-faint">
            Room {code} {peerName ? `· with ${peerName}` : ""}
          </p>
        </div>
      </div>

      {camError ? (
        <div className="card-cosmic p-8 flex flex-col items-center gap-3 text-center">
          <VideoOff className="w-10 h-10 text-danger" />
          <p className="text-sm text-content-muted">
            Camera access is required for the booth.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {/* split screen */}
          <div
            ref={containerRef}
            className={`overflow-hidden bg-black ${
              isFullscreen
                ? "fixed inset-0 z-[60] rounded-none"
                : "relative card-cosmic !p-0 rounded-2xl"
            }`}
          >
            <div
              className={`grid grid-cols-2 gap-0.5 bg-black ${isFullscreen ? "w-full h-full" : ""}`}
            >
              <div
                className={`relative bg-black overflow-hidden ${isFullscreen ? "h-full" : "aspect-[3/4]"}`}
              >
                <Webcam
                  ref={webcamRef}
                  audio={false}
                  mirrored
                  videoConstraints={VIDEO_CONSTRAINTS}
                  onUserMedia={() => setCamReady(true)}
                  onUserMediaError={() => setCamError(true)}
                  className="w-full h-full object-cover"
                  style={{
                    filter: filterCss(filter),
                    transform: `scale(${zoom})`,
                    transition: "transform 0.3s cubic-bezier(0.22, 1, 0.36, 1)",
                  }}
                />
                <span className="absolute bottom-1.5 left-1.5 text-[10px] font-semibold text-white/90 bg-black/40 px-2 py-0.5 rounded-full">
                  You
                </span>
                {/* zoom applies to your own camera only (capture matches the preview) */}
                <div
                  className={`absolute right-1.5 z-10 flex flex-col gap-1 ${isFullscreen ? "bottom-8" : "bottom-1.5"}`}
                  role="group"
                  aria-label="Camera zoom"
                >
                  {ZOOM_LEVELS.map((level) => (
                    <button
                      key={level}
                      type="button"
                      onClick={() => setZoom(level)}
                      aria-label={`Zoom ${level}x`}
                      aria-pressed={zoom === level}
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold border-2 transition-all duration-150 active:scale-90 ${
                        zoom === level
                          ? "bg-accent text-ink border-line"
                          : "bg-black/45 text-white border-white/30 hover:bg-black/65"
                      }`}
                    >
                      {level}x
                    </button>
                  ))}
                </div>
              </div>
              <div
                className={`relative bg-black overflow-hidden ${isFullscreen ? "h-full" : "aspect-[3/4]"}`}
              >
                {/* eslint-disable-next-line jsx-a11y/media-has-caption */}
                <video
                  ref={remoteVideoRef}
                  autoPlay
                  playsInline
                  className="w-full h-full object-cover"
                />
                {phase === "waiting" && (
                  <div className="absolute inset-0 grid place-items-center p-3 text-center">
                    <p className="text-xs text-white/70">
                      Waiting for {otherUser?.name}...
                    </p>
                  </div>
                )}
                <span className="absolute bottom-1.5 left-1.5 text-[10px] font-semibold text-white/90 bg-black/40 px-2 py-0.5 rounded-full">
                  {peerName || "Partner"}
                </span>
              </div>
            </div>

            {/* fullscreen toggle */}
            <button
              type="button"
              onClick={toggleFullscreen}
              aria-label={isFullscreen ? "Exit fullscreen" : "Go fullscreen"}
              className="absolute top-2 right-2 z-10 p-2 rounded-full bg-black/45 text-white border-2 border-white/30 transition-all duration-150 hover:bg-black/65 active:scale-90"
            >
              {isFullscreen ? (
                <Minimize className="w-4 h-4" />
              ) : (
                <Maximize className="w-4 h-4" />
              )}
            </button>

            {/* in fullscreen the start control has to live inside the video card */}
            {isFullscreen && phase === "live" && (
              <div className="absolute inset-x-0 bottom-8 z-10 flex justify-center">
                {isHost ? (
                  <button
                    className="btn-primary !py-2"
                    disabled={!camReady || running}
                    onClick={() => socket?.emit("booth:start", { round: 1 })}
                  >
                    <Camera className="w-4 h-4" />{" "}
                    {running ? "Smile together!" : "Start synced countdown"}
                  </button>
                ) : (
                  <p className="text-xs font-semibold text-white/90 bg-black/40 px-3 py-1.5 rounded-full">
                    {running
                      ? "Smile together!"
                      : `Waiting for ${peerName || "the host"} to start...`}
                  </p>
                )}
              </div>
            )}

            <CountdownOverlay count={count} />
            <FlashOverlay on={flash} />
          </div>

          {phase === "waiting" && (
            <div className="card-cosmic p-4 space-y-3">
              <p className="text-sm text-content-muted text-center">
                Send this link to {otherUser?.name}. The booth starts when they join.
              </p>
              <p className="text-center font-mono text-xs bg-accent/10 rounded-xl px-3 py-2 break-all">
                {inviteUrl}
              </p>
              <div className="grid grid-cols-2 gap-2">
                <button className="btn-secondary !py-2.5" onClick={copyInvite}>
                  <Copy className="w-4 h-4" /> Copy link
                </button>
                <button className="btn-primary !py-2.5" onClick={shareInvite}>
                  <Share2 className="w-4 h-4" /> Share
                </button>
              </div>
            </div>
          )}

          {(phase === "live" || phase === "pickLayout") && (
            <>
              <ShotProgress shots={myShots.filter(Boolean)} filter={filter} />
              <FilterBar value={filter} onChange={setFilter} disabled={running} />
            </>
          )}

          {phase === "live" &&
            (isHost ? (
              <button
                className="btn-primary w-full !py-3.5"
                disabled={!camReady || running}
                onClick={() => socket?.emit("booth:start", { round: 1 })}
              >
                <Camera className="w-4 h-4" />{" "}
                {running ? "Smile together!" : "Start synced countdown"}
              </button>
            ) : (
              <p className="text-center text-sm text-content-muted">
                {running
                  ? "Smile together!"
                  : `Waiting for ${peerName || "the host"} to start the countdown...`}
              </p>
            ))}

          {phase === "pickLayout" && (
            <div className="card-cosmic p-4 space-y-3">
              <p className="text-sm font-medium text-center">
                All 8 photos captured! Pick your strip layout:
              </p>
              <div className="grid grid-cols-2 gap-2">
                <motion.button
                  whileTap={{ scale: 0.96 }}
                  className="btn-secondary !py-3"
                  onClick={() => openEditor("paired")}
                >
                  <Columns2 className="w-4 h-4" /> Side by side
                </motion.button>
                <motion.button
                  whileTap={{ scale: 0.96 }}
                  className="btn-secondary !py-3"
                  onClick={() => openEditor("single")}
                >
                  <Rows3 className="w-4 h-4" /> One column
                </motion.button>
              </div>
              <p className="text-[10px] text-content-faint text-center">
                We each get our own copy to edit. Decorate it your way.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default BoothRoom;
