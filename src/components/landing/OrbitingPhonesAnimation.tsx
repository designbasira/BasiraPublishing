import { motion } from "motion/react";
import { useMemo } from "react";
import {
  Facebook,
  Instagram,
  Youtube,
  Linkedin,
  Send,
  MessageCircle,
  Twitter,
  Hash,
  AtSign
} from "lucide-react";
import { useReducedMotion, motionConfig } from "../../hooks/useReducedMotion";
import { useInViewAnimation } from "../../hooks/useInViewAnimation";

// Les 12 plateformes avec leurs icônes
const platforms = [
  { name: "Facebook", Icon: Facebook },
  { name: "Instagram", Icon: Instagram },
  { name: "TikTok", Icon: Hash },
  { name: "LinkedIn", Icon: Linkedin },
  { name: "YouTube", Icon: Youtube },
  { name: "Pinterest", Icon: AtSign },
  { name: "Snapchat", Icon: MessageCircle },
  { name: "Reddit", Icon: Hash },
  { name: "WhatsApp", Icon: MessageCircle },
  { name: "Telegram", Icon: Send },
  { name: "X", Icon: Twitter },
  { name: "Discord", Icon: Hash },
];

export function OrbitingPhonesAnimation() {
  const { motionLevel } = useReducedMotion();
  const { ref, isInView } = useInViewAnimation({ threshold: 0.1, rootMargin: '100px' });

  // Précalculer les positions orbitales
  const orbitalPositions = useMemo(() => {
    const orbitRadius = 320;
    return platforms.map((_, index) => {
      const angleOffset = (index * 360) / platforms.length;
      const angleRad = (angleOffset - 90) * Math.PI / 180;
      return {
        x: Math.cos(angleRad) * orbitRadius,
        y: Math.sin(angleRad) * orbitRadius,
      };
    });
  }, []);

  // Nombre de plateformes à afficher selon le niveau de motion
  const visiblePlatforms = useMemo(() => {
    if (motionLevel === 'minimal') return platforms.slice(0, 4);
    if (motionLevel === 'reduced') return platforms.slice(0, 6);
    return platforms;
  }, [motionLevel]);

  // Configuration des animations selon le niveau
  const animationConfig = useMemo(() => ({
    glowDuration: motionLevel === 'full' ? 5 : motionLevel === 'reduced' ? 8 : 0,
    orbitDuration: motionLevel === 'full' ? 25 : motionLevel === 'reduced' ? 40 : 0,
    phonePulseDuration: motionLevel === 'full' ? 3 : motionLevel === 'reduced' ? 5 : 0,
    buttonGlowDuration: motionLevel === 'full' ? 2 : motionLevel === 'reduced' ? 4 : 0,
    repeat: motionConfig.repeat[motionLevel],
    blur: motionConfig.blur[motionLevel],
  }), [motionLevel]);

  // Mode minimal: rendu statique
  if (motionLevel === 'minimal') {
    return (
      <div ref={ref} className="relative mx-auto h-[700px] md:h-[800px] max-w-5xl flex items-center justify-center">
        <div className="absolute inset-0 bg-gradient-to-b from-[#0A0A0F] via-[#13131A] to-[#0A0A0F] rounded-3xl opacity-50" />
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-[#ffc327]/10 rounded-full" />

        {/* Smartphone statique */}
        <div className="relative z-30">
          <div className="relative w-[220px] h-[450px] bg-gradient-to-br from-[#1a1a24] via-[#13131A] to-[#0d0d12] rounded-[50px] border-[6px] border-[#2a2a34] shadow-2xl overflow-hidden">
            <div className="absolute top-4 left-1/2 -translate-x-1/2 w-24 h-7 bg-black rounded-full z-20" />
            <div className="absolute inset-4 bg-gradient-to-br from-[#1a1a28] via-[#0d0d12] to-[#13131A] rounded-[42px] overflow-hidden">
              <div className="relative h-full p-4 flex flex-col">
                <div className="flex items-center justify-between mb-4 mt-6">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-gradient-to-br from-[#ffc327] to-[#d4af37] rounded-xl flex items-center justify-center">
                      <svg className="w-5 h-5 text-black" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
                      </svg>
                    </div>
                    <div className="h-3 w-20 bg-[#ffc327]/20 rounded" />
                  </div>
                </div>
                <div className="flex-1 flex items-center justify-center">
                  <div className="w-32 h-32 bg-gradient-to-br from-[#ffc327]/20 to-[#d4af37]/10 rounded-3xl border border-[#ffc327]/30 flex items-center justify-center">
                    <svg className="w-12 h-12 text-[#ffc327]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  </div>
                </div>
                <div className="w-full h-12 bg-gradient-to-r from-[#ffc327] to-[#d4af37] rounded-2xl flex items-center justify-center">
                  <span className="text-black font-semibold text-sm">Publish to 12 platforms</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Icônes statiques */}
        {visiblePlatforms.map((platform, index) => {
          const pos = orbitalPositions[index];
          return (
            <div
              key={platform.name}
              className="absolute z-10"
              style={{
                left: `calc(50% + ${pos.x}px)`,
                top: `calc(50% + ${pos.y}px)`,
                transform: 'translate(-50%, -50%)',
              }}
            >
              <div className="w-14 h-14 md:w-16 md:h-16 flex items-center justify-center rounded-2xl bg-[#1a1a24] border-2 border-[#ffc327] shadow-lg">
                <platform.Icon className="w-7 h-7 md:w-8 md:h-8 text-[#ffc327]" />
              </div>
            </div>
          );
        })}

        {/* Texte */}
        <div className="absolute bottom-12 left-1/2 -translate-x-1/2 text-center">
          <p className="text-lg md:text-xl font-bold bg-gradient-to-r from-[#FFD700] via-[#ffc327] to-[#d4af37] bg-clip-text text-transparent">
            1 post = 12 platforms
          </p>
        </div>
      </div>
    );
  }

  return (
    <div ref={ref} className="relative mx-auto h-[700px] md:h-[800px] max-w-5xl flex items-center justify-center">
      {/* Fond avec texture légère */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#0A0A0F] via-[#13131A] to-[#0A0A0F] rounded-3xl opacity-50" />

      {/* Glow ambiant jaune central - conditionnel */}
      {isInView && animationConfig.glowDuration > 0 ? (
        <motion.div
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-[#ffc327]/10 rounded-full"
          style={{ filter: `blur(${animationConfig.blur}px)` }}
          animate={{
            scale: [1, 1.4, 1],
            opacity: [0.2, 0.4, 0.2],
          }}
          transition={{
            duration: animationConfig.glowDuration,
            repeat: animationConfig.repeat,
            ease: "easeInOut",
          }}
        />
      ) : (
        <div
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-[#ffc327]/10 rounded-full"
          style={{ filter: `blur(${animationConfig.blur}px)` }}
        />
      )}

      {/* Smartphone central */}
      <div className="relative z-30">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1.2, ease: "easeOut" }}
          className="relative"
        >
          {/* Corps du téléphone */}
          <div className="relative w-[220px] h-[450px] bg-gradient-to-br from-[#1a1a24] via-[#13131A] to-[#0d0d12] rounded-[50px] border-[6px] border-[#2a2a34] shadow-2xl overflow-hidden">
            <div className="absolute top-4 left-1/2 -translate-x-1/2 w-24 h-7 bg-black rounded-full z-20" />

            {/* Écran */}
            <div className="absolute inset-4 bg-gradient-to-br from-[#1a1a28] via-[#0d0d12] to-[#13131A] rounded-[42px] overflow-hidden">
              <div className="relative h-full p-4 flex flex-col">
                <div className="flex items-center justify-between mb-4 mt-6">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-gradient-to-br from-[#ffc327] to-[#d4af37] rounded-xl flex items-center justify-center">
                      <svg className="w-5 h-5 text-black" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
                      </svg>
                    </div>
                    <div className="h-3 w-20 bg-[#ffc327]/20 rounded" />
                  </div>
                  <div className="w-6 h-6 border-2 border-[#ffc327]/30 rounded-lg" />
                </div>

                {/* Zone de contenu - post preview */}
                <div className="flex-1 flex items-center justify-center">
                  {isInView && animationConfig.phonePulseDuration > 0 ? (
                    <motion.div
                      animate={{ scale: [1, 1.05, 1] }}
                      transition={{
                        duration: animationConfig.phonePulseDuration,
                        repeat: animationConfig.repeat,
                        ease: "easeInOut",
                      }}
                      className="w-32 h-32 bg-gradient-to-br from-[#ffc327]/20 to-[#d4af37]/10 rounded-3xl border border-[#ffc327]/30 flex items-center justify-center"
                    >
                      <svg className="w-12 h-12 text-[#ffc327]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                    </motion.div>
                  ) : (
                    <div className="w-32 h-32 bg-gradient-to-br from-[#ffc327]/20 to-[#d4af37]/10 rounded-3xl border border-[#ffc327]/30 flex items-center justify-center">
                      <svg className="w-12 h-12 text-[#ffc327]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                    </div>
                  )}
                </div>

                {/* Bouton de publication */}
                {isInView && animationConfig.buttonGlowDuration > 0 ? (
                  <motion.div
                    animate={{
                      boxShadow: [
                        "0 0 20px rgba(255, 195, 39, 0.3)",
                        "0 0 40px rgba(255, 195, 39, 0.5)",
                        "0 0 20px rgba(255, 195, 39, 0.3)",
                      ],
                    }}
                    transition={{
                      duration: animationConfig.buttonGlowDuration,
                      repeat: animationConfig.repeat,
                      ease: "easeInOut",
                    }}
                    className="w-full h-12 bg-gradient-to-r from-[#ffc327] to-[#d4af37] rounded-2xl flex items-center justify-center"
                  >
                    <span className="text-black font-semibold text-sm">Publish to 12 platforms</span>
                  </motion.div>
                ) : (
                  <div
                    className="w-full h-12 bg-gradient-to-r from-[#ffc327] to-[#d4af37] rounded-2xl flex items-center justify-center"
                    style={{ boxShadow: "0 0 30px rgba(255, 195, 39, 0.4)" }}
                  >
                    <span className="text-black font-semibold text-sm">Publish to 12 platforms</span>
                  </div>
                )}
              </div>

              <div className="absolute inset-0 opacity-[0.02] pointer-events-none"
                style={{
                  backgroundImage: 'repeating-linear-gradient(0deg, #fff 0px, #fff 1px, transparent 1px, transparent 2px)',
                  backgroundSize: '2px 2px'
                }}
              />
            </div>

            <div className="absolute inset-0 bg-gradient-to-br from-white/5 via-transparent to-transparent rounded-[50px] pointer-events-none" />
            <div className="absolute -right-1 top-24 w-1 h-14 bg-[#2a2a34] rounded-l" />
            <div className="absolute -left-1 top-20 w-1 h-8 bg-[#2a2a34] rounded-r" />
            <div className="absolute -left-1 top-32 w-1 h-8 bg-[#2a2a34] rounded-r" />
          </div>

          {/* Glow jaune du téléphone */}
          {isInView && animationConfig.glowDuration > 0 ? (
            <motion.div
              className="absolute inset-0 bg-[#ffc327] rounded-[50px] blur-3xl -z-10 opacity-40"
              animate={{
                opacity: [0.3, 0.6, 0.3],
                scale: [1, 1.15, 1],
              }}
              transition={{
                duration: animationConfig.phonePulseDuration,
                repeat: animationConfig.repeat,
                ease: "easeInOut",
              }}
            />
          ) : (
            <div className="absolute inset-0 bg-[#ffc327] rounded-[50px] blur-3xl -z-10 opacity-40" />
          )}

          <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 w-40 h-8 bg-black/40 rounded-full blur-2xl -z-20" />
        </motion.div>
      </div>

      {/* Logos des plateformes - orbite conditionnelle */}
      {isInView && animationConfig.orbitDuration > 0 ? (
        visiblePlatforms.map((platform, index) => {
          const pos = orbitalPositions[index];
          return (
            <motion.div
              key={platform.name}
              className="absolute left-1/2 top-1/2"
              style={{ width: "1px", height: "1px" }}
              animate={{ rotate: 360 }}
              transition={{
                duration: animationConfig.orbitDuration,
                repeat: animationConfig.repeat,
                ease: "linear",
              }}
            >
              <motion.div
                className="absolute"
                initial={{ x: 0, y: 0, scale: 0, opacity: 0 }}
                animate={{
                  x: [0, pos.x, pos.x, 0],
                  y: [0, pos.y, pos.y, 0],
                  scale: [0, 1, 1, 0],
                  opacity: [0, 1, 1, 0],
                }}
                transition={{
                  duration: 8,
                  repeat: animationConfig.repeat,
                  ease: "easeInOut",
                  delay: index * (motionLevel === 'reduced' ? 0.9 : 0.6),
                  times: [0, 0.3, 0.7, 1],
                }}
              >
                <motion.div
                  className="relative -translate-x-1/2 -translate-y-1/2"
                  animate={{
                    rotate: -360,
                    scale: motionLevel === 'full' ? [1, 1.15, 1] : 1,
                  }}
                  transition={{
                    rotate: {
                      duration: animationConfig.orbitDuration,
                      repeat: animationConfig.repeat,
                      ease: "linear",
                    },
                    scale: motionLevel === 'full' ? {
                      duration: 2,
                      repeat: animationConfig.repeat,
                      ease: "easeInOut",
                      delay: index * 0.2,
                    } : undefined,
                  }}
                >
                  <div
                    className="w-14 h-14 md:w-16 md:h-16 flex items-center justify-center rounded-2xl bg-[#1a1a24] border-2 border-[#ffc327] shadow-lg relative"
                    style={{ boxShadow: "0 0 25px rgba(255, 195, 39, 0.4)" }}
                  >
                    <platform.Icon className="w-7 h-7 md:w-8 md:h-8 text-[#ffc327]" />
                    <div className="absolute inset-0 bg-[#ffc327] rounded-2xl blur-lg opacity-20 -z-10" />
                  </div>
                </motion.div>
              </motion.div>
            </motion.div>
          );
        })
      ) : (
        // Icônes statiques quand hors viewport
        visiblePlatforms.map((platform, index) => {
          const pos = orbitalPositions[index];
          return (
            <div
              key={platform.name}
              className="absolute z-10"
              style={{
                left: `calc(50% + ${pos.x}px)`,
                top: `calc(50% + ${pos.y}px)`,
                transform: 'translate(-50%, -50%)',
              }}
            >
              <div className="w-14 h-14 md:w-16 md:h-16 flex items-center justify-center rounded-2xl bg-[#1a1a24] border-2 border-[#ffc327] shadow-lg">
                <platform.Icon className="w-7 h-7 md:w-8 md:h-8 text-[#ffc327]" />
              </div>
            </div>
          );
        })
      )}

      {/* Texte "1 post = 12 platforms" */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 2, duration: 1 }}
        className="absolute bottom-12 left-1/2 -translate-x-1/2 text-center"
      >
        {isInView && animationConfig.glowDuration > 0 ? (
          <motion.p
            animate={{ opacity: [0.7, 1, 0.7] }}
            transition={{
              duration: 3,
              repeat: animationConfig.repeat,
              ease: "easeInOut",
            }}
            className="text-lg md:text-xl font-bold bg-gradient-to-r from-[#FFD700] via-[#ffc327] to-[#d4af37] bg-clip-text text-transparent"
          >
            1 post = 12 platforms
          </motion.p>
        ) : (
          <p className="text-lg md:text-xl font-bold bg-gradient-to-r from-[#FFD700] via-[#ffc327] to-[#d4af37] bg-clip-text text-transparent">
            1 post = 12 platforms
          </p>
        )}
      </motion.div>
    </div>
  );
}
