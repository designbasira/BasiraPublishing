import { motion } from "motion/react";
import {
  Facebook,
  Instagram,
  Youtube,
  Linkedin,
  Send,
  MessageCircle,
  Twitter
} from "lucide-react";

// Les 12 plateformes avec leurs icônes
const platforms = [
  {
    name: "Facebook",
    icon: Facebook,
    delay: 0
  },
  {
    name: "Instagram",
    icon: Instagram,
    delay: 0.5
  },
  {
    name: "TikTok",
    icon: "TT", // Text fallback
    delay: 1
  },
  {
    name: "LinkedIn",
    icon: Linkedin,
    delay: 1.5
  },
  {
    name: "YouTube",
    icon: Youtube,
    delay: 2
  },
  {
    name: "Pinterest",
    icon: "P",
    delay: 2.5
  },
  {
    name: "Snapchat",
    icon: "S",
    delay: 3
  },
  {
    name: "Reddit",
    icon: "R",
    delay: 3.5
  },
  {
    name: "WhatsApp",
    icon: MessageCircle,
    delay: 4
  },
  {
    name: "Telegram",
    icon: Send,
    delay: 4.5
  },
  {
    name: "X/Twitter",
    icon: Twitter,
    delay: 5
  },
  {
    name: "Discord",
    icon: "D",
    delay: 5.5
  },
];

export function OrbitingPhonesAnimation() {
  return (
    <div className="relative mx-auto h-[600px] md:h-[700px] max-w-4xl">
      {/* Fond avec texture légère */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#0f0f14] via-[#13131A] to-[#0f0f14] rounded-3xl" />

      {/* Glow ambiant jaune */}
      <motion.div
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] bg-[#ffc327]/20 rounded-full blur-[100px]"
        animate={{
          scale: [1, 1.3, 1],
          opacity: [0.3, 0.5, 0.3],
        }}
        transition={{
          duration: 4,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />

      {/* Smartphone central */}
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-30">
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1, ease: "easeOut" }}
          className="relative"
        >
          {/* Corps du téléphone */}
          <div className="relative w-[180px] h-[360px] bg-gradient-to-br from-[#1a1a24] to-[#0d0d12] rounded-[40px] border-4 border-[#2a2a34] shadow-2xl overflow-hidden">
            {/* Écran */}
            <div className="absolute inset-3 bg-gradient-to-br from-[#13131A] via-[#1a1a24] to-[#13131A] rounded-[32px] overflow-hidden">
              {/* Barre de statut */}
              <div className="h-8 bg-[#0d0d12]/50 backdrop-blur-sm flex items-center justify-between px-4">
                <span className="text-[8px] text-[#ffc327]">9:41</span>
                <div className="flex gap-1">
                  <div className="w-3 h-3 bg-[#ffc327]/30 rounded-sm" />
                  <div className="w-3 h-3 bg-[#ffc327]/30 rounded-sm" />
                </div>
              </div>

              {/* Contenu de l'écran avec icône */}
              <div className="flex items-center justify-center h-[calc(100%-2rem)]">
                <motion.div
                  animate={{
                    scale: [1, 1.1, 1],
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                >
                  <svg
                    className="w-16 h-16 text-[#ffc327]"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                    />
                  </svg>
                </motion.div>
              </div>
            </div>

            {/* Bouton home */}
            <div className="absolute bottom-2 left-1/2 -translate-x-1/2 w-12 h-1 bg-[#ffc327]/40 rounded-full" />

            {/* Reflet sur l'écran */}
            <div className="absolute inset-0 bg-gradient-to-br from-white/5 via-transparent to-transparent rounded-[40px] pointer-events-none" />
          </div>

          {/* Glow jaune du téléphone */}
          <motion.div
            className="absolute inset-0 bg-[#ffc327] rounded-[40px] blur-2xl -z-10"
            animate={{
              opacity: [0.2, 0.4, 0.2],
              scale: [1, 1.1, 1],
            }}
            transition={{
              duration: 3,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
        </motion.div>
      </div>

      {/* Cercle d'orbite (guide visuel subtil) */}
      <svg className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] md:w-[600px] md:h-[600px]">
        <motion.circle
          cx="50%"
          cy="50%"
          r="45%"
          fill="none"
          stroke="#ffc327"
          strokeWidth="1"
          strokeDasharray="8 8"
          opacity="0.1"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 2, ease: "easeInOut" }}
        />
      </svg>

      {/* Logos des plateformes en orbite */}
      {platforms.map((platform, index) => {
        const totalPlatforms = platforms.length;
        const angle = (index * 360) / totalPlatforms;

        return (
          <motion.div
            key={platform.name}
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
            initial={{ opacity: 0 }}
            animate={{
              opacity: 1,
              rotate: 360,
            }}
            transition={{
              opacity: { delay: platform.delay * 0.1, duration: 0.5 },
              rotate: {
                duration: 20,
                repeat: Infinity,
                ease: "linear",
              },
            }}
            style={{
              width: "500px",
              height: "500px",
            }}
          >
            <motion.div
              className="absolute"
              style={{
                left: "50%",
                top: "0%",
                transform: `rotate(${angle}deg) translateX(-50%)`,
              }}
              animate={{
                scale: [1, 1.2, 1],
              }}
              transition={{
                scale: {
                  duration: 2,
                  repeat: Infinity,
                  ease: "easeInOut",
                  delay: index * 0.2,
                },
              }}
            >
              <motion.div
                className="relative w-14 h-14 md:w-16 md:h-16 flex items-center justify-center rounded-2xl bg-[#1a1a24] border-2 border-[#ffc327] shadow-lg"
                style={{
                  transform: `rotate(-${angle}deg)`,
                  boxShadow: "0 0 20px rgba(255, 195, 39, 0.3)",
                }}
                whileHover={{ scale: 1.3 }}
              >
                {/* Icône */}
                {typeof platform.icon === "string" ? (
                  <span className="text-[#ffc327] font-bold text-xl">
                    {platform.icon}
                  </span>
                ) : (
                  <platform.icon className="w-7 h-7 md:w-8 md:h-8 text-[#ffc327]" />
                )}

                {/* Glow de l'icône */}
                <div className="absolute inset-0 bg-[#ffc327] rounded-2xl blur-md opacity-20 -z-10" />
              </motion.div>
            </motion.div>
          </motion.div>
        );
      })}

      {/* Texte "1 Host" */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 2 }}
        className="absolute left-1/2 bottom-20 -translate-x-1/2 text-center"
      >
        <p className="text-sm text-[#ffc327]/60 font-medium">1 Host</p>
      </motion.div>

      {/* Texte "1 post = 12 platforms" */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 2.3 }}
        className="absolute left-1/2 bottom-8 -translate-x-1/2 text-center"
      >
        <p className="text-base md:text-lg font-semibold bg-gradient-to-r from-[#FFD700] via-[#ffc327] to-[#d4af37] bg-clip-text text-transparent">
          1 post = 12 platforms
        </p>
      </motion.div>
    </div>
  );
}
