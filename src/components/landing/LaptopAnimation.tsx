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
  TrendingUp,
  BarChart3,
  PieChart,
  Activity
} from "lucide-react";
import { useReducedMotion, motionConfig } from "../../hooks/useReducedMotion";
import { useInViewAnimation } from "../../hooks/useInViewAnimation";

// Les 12 plateformes
const platforms = [
  { name: "Facebook", Icon: Facebook },
  { name: "Instagram", Icon: Instagram },
  { name: "TikTok", Icon: Hash },
  { name: "LinkedIn", Icon: Linkedin },
  { name: "YouTube", Icon: Youtube },
  { name: "Pinterest", Icon: Hash },
  { name: "Snapchat", Icon: MessageCircle },
  { name: "Reddit", Icon: Hash },
  { name: "WhatsApp", Icon: MessageCircle },
  { name: "Telegram", Icon: Send },
  { name: "X", Icon: Twitter },
  { name: "Discord", Icon: Hash },
];

export function LaptopAnimation() {
  const { motionLevel, shouldReduceMotion } = useReducedMotion();
  const { ref, isInView } = useInViewAnimation({ threshold: 0.1, rootMargin: '100px' });

  // Précalculer les positions orbitales pour éviter les recalculs à chaque frame
  const orbitalPositions = useMemo(() => {
    const orbitRadius = 280;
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
    glowDuration: motionLevel === 'full' ? 6 : motionLevel === 'reduced' ? 10 : 0,
    orbitDuration: motionLevel === 'full' ? 30 : motionLevel === 'reduced' ? 50 : 0,
    chartDuration: motionLevel === 'full' ? 2 : motionLevel === 'reduced' ? 4 : 0,
    repeat: motionConfig.repeat[motionLevel],
    blur: motionConfig.blur[motionLevel],
  }), [motionLevel]);

  // Mode minimal: rendu statique
  if (motionLevel === 'minimal') {
    return (
      <div ref={ref} className="relative h-[500px] lg:h-[600px] flex items-center justify-center">
        {/* Fond simple sans blur */}
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[#ffc327]/10 rounded-full" />

        {/* Laptop statique */}
        <div className="relative z-50">
          <div className="relative">
            <div className="relative w-[400px] h-[250px] bg-gradient-to-br from-[#2a2a34] via-[#1a1a24] to-[#2a2a34] rounded-t-2xl border-[6px] border-[#ffc327] shadow-2xl overflow-hidden">
              <div className="absolute inset-0 rounded-t-xl overflow-hidden">
                <div className="absolute inset-2 bg-gradient-to-br from-[#0d0d12] via-[#13131A] to-[#0d0d12] rounded-lg overflow-hidden">
                  <div className="relative h-full p-3">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <div className="w-5 h-5 bg-gradient-to-br from-[#ffc327] to-[#d4af37] rounded-lg" />
                        <div className="h-2 w-16 bg-[#ffc327]/20 rounded" />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2 h-[calc(100%-2rem)]">
                      {[TrendingUp, BarChart3, PieChart, Activity].map((Icon, i) => (
                        <div key={i} className="bg-[#1a1a24]/50 rounded-lg p-2 border border-[#ffc327]/20">
                          <Icon className="w-3 h-3 text-[#ffc327] mb-2" />
                          <div className="h-8 bg-[#ffc327]/10 rounded" />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="relative w-[420px] h-3 bg-gradient-to-b from-[#2a2a34] to-[#1a1a24] -mt-1"
              style={{ clipPath: "polygon(5% 0%, 95% 0%, 100% 100%, 0% 100%)" }}
            />
          </div>
        </div>

        {/* Icônes statiques positionnées */}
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
              <div className="w-16 h-16 flex items-center justify-center rounded-2xl bg-[#1a1a24] border-2 border-[#ffc327] shadow-lg">
                <platform.Icon className="w-8 h-8 text-[#ffc327]" />
              </div>
            </div>
          );
        })}

        {/* Texte */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2">
          <div className="rounded-lg border border-[#ffc327]/30 bg-[#13131A]/90 px-6 py-3 backdrop-blur-sm">
            <p className="text-base md:text-lg font-bold bg-gradient-to-r from-[#FFD700] via-[#ffc327] to-[#d4af37] bg-clip-text text-transparent whitespace-nowrap">
              1 post = 12 platforms
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div ref={ref} className="relative h-[500px] lg:h-[600px] flex items-center justify-center">
      {/* Glow ambiant jaune - conditionnel au viewport et au niveau */}
      {isInView && animationConfig.glowDuration > 0 && (
        <motion.div
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[#ffc327]/10 rounded-full"
          style={{ filter: `blur(${animationConfig.blur}px)` }}
          animate={{
            scale: [1, 1.3, 1],
            opacity: [0.2, 0.5, 0.2],
          }}
          transition={{
            duration: animationConfig.glowDuration,
            repeat: animationConfig.repeat,
            ease: "easeInOut",
          }}
        />
      )}
      {!isInView && (
        <div
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[#ffc327]/10 rounded-full"
          style={{ filter: `blur(${animationConfig.blur}px)` }}
        />
      )}

      {/* Laptop central */}
      <div className="relative z-50">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1, ease: "easeOut" }}
          className="relative"
        >
          {/* Base du laptop */}
          <div className="relative">
            {/* Écran */}
            <div className="relative w-[400px] h-[250px] bg-gradient-to-br from-[#2a2a34] via-[#1a1a24] to-[#2a2a34] rounded-t-2xl border-[6px] border-[#ffc327] shadow-2xl overflow-hidden">
              <div className="absolute inset-0 rounded-t-xl overflow-hidden">
                <div className="absolute inset-2 bg-gradient-to-br from-[#0d0d12] via-[#13131A] to-[#0d0d12] rounded-lg overflow-hidden">
                  <div className="relative h-full p-3">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <div className="w-5 h-5 bg-gradient-to-br from-[#ffc327] to-[#d4af37] rounded-lg" />
                        <div className="h-2 w-16 bg-[#ffc327]/20 rounded" />
                      </div>
                      <div className="flex gap-1">
                        <div className="w-2 h-2 rounded-full bg-red-500/50" />
                        <div className="w-2 h-2 rounded-full bg-yellow-500/50" />
                        <div className="w-2 h-2 rounded-full bg-green-500/50" />
                      </div>
                    </div>

                    {/* Grid d'infographies - animations uniquement si visible */}
                    <div className="grid grid-cols-2 gap-2 h-[calc(100%-2rem)]">
                      {/* Chart 1 - Courbe */}
                      <div className="bg-[#1a1a24]/50 rounded-lg p-2 border border-[#ffc327]/20">
                        <div className="flex items-center gap-1 mb-1">
                          <TrendingUp className="w-3 h-3 text-[#ffc327]" />
                          <div className="h-1.5 w-8 bg-[#ffc327]/30 rounded" />
                        </div>
                        <svg className="w-full h-12" viewBox="0 0 100 40">
                          {isInView && animationConfig.chartDuration > 0 ? (
                            <>
                              <motion.path
                                d="M 0 35 Q 25 25 50 15 T 100 5"
                                stroke="#ffc327"
                                strokeWidth="2"
                                fill="none"
                                initial={{ pathLength: 0 }}
                                animate={{ pathLength: 1 }}
                                transition={{ duration: animationConfig.chartDuration, repeat: animationConfig.repeat, repeatDelay: 1 }}
                              />
                              <motion.path
                                d="M 0 35 Q 25 25 50 15 T 100 5 L 100 40 L 0 40 Z"
                                fill="url(#gradient1)"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 0.3 }}
                                transition={{ duration: animationConfig.chartDuration, repeat: animationConfig.repeat, repeatDelay: 1 }}
                              />
                            </>
                          ) : (
                            <>
                              <path d="M 0 35 Q 25 25 50 15 T 100 5" stroke="#ffc327" strokeWidth="2" fill="none" />
                              <path d="M 0 35 Q 25 25 50 15 T 100 5 L 100 40 L 0 40 Z" fill="url(#gradient1)" opacity="0.3" />
                            </>
                          )}
                          <defs>
                            <linearGradient id="gradient1" x1="0%" y1="0%" x2="0%" y2="100%">
                              <stop offset="0%" stopColor="#ffc327" stopOpacity="0.5" />
                              <stop offset="100%" stopColor="#ffc327" stopOpacity="0" />
                            </linearGradient>
                          </defs>
                        </svg>
                      </div>

                      {/* Chart 2 - Barres */}
                      <div className="bg-[#1a1a24]/50 rounded-lg p-2 border border-[#ffc327]/20">
                        <div className="flex items-center gap-1 mb-1">
                          <BarChart3 className="w-3 h-3 text-[#ffc327]" />
                          <div className="h-1.5 w-8 bg-[#ffc327]/30 rounded" />
                        </div>
                        <div className="flex items-end justify-around h-12 gap-1">
                          {[60, 85, 70, 95, 75].map((height, i) => (
                            isInView && animationConfig.chartDuration > 0 ? (
                              <motion.div
                                key={i}
                                className="flex-1 bg-gradient-to-t from-[#ffc327] to-[#d4af37] rounded-t"
                                initial={{ height: 0 }}
                                animate={{ height: `${height}%` }}
                                transition={{
                                  duration: animationConfig.chartDuration / 2,
                                  delay: i * 0.1,
                                  repeat: animationConfig.repeat,
                                  repeatDelay: 2
                                }}
                              />
                            ) : (
                              <div
                                key={i}
                                className="flex-1 bg-gradient-to-t from-[#ffc327] to-[#d4af37] rounded-t"
                                style={{ height: `${height}%` }}
                              />
                            )
                          ))}
                        </div>
                      </div>

                      {/* Chart 3 - Cercle */}
                      <div className="bg-[#1a1a24]/50 rounded-lg p-2 border border-[#ffc327]/20">
                        <div className="flex items-center gap-1 mb-1">
                          <PieChart className="w-3 h-3 text-[#ffc327]" />
                          <div className="h-1.5 w-8 bg-[#ffc327]/30 rounded" />
                        </div>
                        <div className="flex items-center justify-center h-12">
                          <svg className="w-10 h-10" viewBox="0 0 100 100">
                            {isInView && animationConfig.chartDuration > 0 ? (
                              <motion.circle
                                cx="50"
                                cy="50"
                                r="40"
                                fill="none"
                                stroke="#ffc327"
                                strokeWidth="20"
                                strokeDasharray="251"
                                initial={{ strokeDashoffset: 251 }}
                                animate={{ strokeDashoffset: [251, 0, 251] }}
                                transition={{ duration: animationConfig.chartDuration * 1.5, repeat: animationConfig.repeat }}
                              />
                            ) : (
                              <circle cx="50" cy="50" r="40" fill="none" stroke="#ffc327" strokeWidth="20" strokeDasharray="251" strokeDashoffset="100" />
                            )}
                            <circle cx="50" cy="50" r="25" fill="#ffc327" opacity="0.2" />
                          </svg>
                        </div>
                      </div>

                      {/* Chart 4 - KPIs */}
                      <div className="bg-[#1a1a24]/50 rounded-lg p-2 border border-[#ffc327]/20">
                        <div className="flex items-center gap-1 mb-1">
                          <Activity className="w-3 h-3 text-[#ffc327]" />
                          <div className="h-1.5 w-8 bg-[#ffc327]/30 rounded" />
                        </div>
                        <div className="space-y-1">
                          {isInView && animationConfig.chartDuration > 0 ? (
                            <>
                              <motion.div
                                className="h-2 bg-[#ffc327]/30 rounded"
                                animate={{ width: ["40%", "80%", "40%"] }}
                                transition={{ duration: animationConfig.chartDuration, repeat: animationConfig.repeat }}
                              />
                              <motion.div
                                className="h-2 bg-[#ffc327]/30 rounded"
                                animate={{ width: ["60%", "90%", "60%"] }}
                                transition={{ duration: animationConfig.chartDuration, delay: 0.3, repeat: animationConfig.repeat }}
                              />
                              <motion.div
                                className="h-2 bg-[#ffc327]/30 rounded"
                                animate={{ width: ["50%", "70%", "50%"] }}
                                transition={{ duration: animationConfig.chartDuration, delay: 0.6, repeat: animationConfig.repeat }}
                              />
                            </>
                          ) : (
                            <>
                              <div className="h-2 bg-[#ffc327]/30 rounded" style={{ width: '60%' }} />
                              <div className="h-2 bg-[#ffc327]/30 rounded" style={{ width: '75%' }} />
                              <div className="h-2 bg-[#ffc327]/30 rounded" style={{ width: '60%' }} />
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div
                    className="absolute inset-0 opacity-[0.015] pointer-events-none"
                    style={{
                      backgroundImage: 'repeating-linear-gradient(0deg, #fff 0px, #fff 1px, transparent 1px, transparent 2px)',
                      backgroundSize: '2px 2px'
                    }}
                  />
                </div>
              </div>

              <div className="absolute inset-0 bg-gradient-to-br from-white/10 via-transparent to-transparent pointer-events-none" />
              <div className="absolute top-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-[#1a1a24] rounded-full border border-[#2a2a34]" />

              {/* Glow de l'écran - conditionnel */}
              {isInView && animationConfig.glowDuration > 0 ? (
                <motion.div
                  className="absolute inset-0 bg-[#ffc327] opacity-10 blur-2xl"
                  animate={{ opacity: [0.1, 0.25, 0.1] }}
                  transition={{ duration: 3, repeat: animationConfig.repeat, ease: "easeInOut" }}
                />
              ) : (
                <div className="absolute inset-0 bg-[#ffc327] opacity-15 blur-2xl" />
              )}
            </div>

            <div className="relative w-[420px] h-3 bg-gradient-to-b from-[#2a2a34] to-[#1a1a24] -mt-1"
              style={{ clipPath: "polygon(5% 0%, 95% 0%, 100% 100%, 0% 100%)" }}
            />
            <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-72 h-6 bg-black/50 rounded-full blur-2xl" />
          </div>

          {/* Glow jaune autour du laptop */}
          {isInView && animationConfig.glowDuration > 0 ? (
            <motion.div
              className="absolute inset-0 bg-[#ffc327] rounded-2xl blur-3xl -z-10 opacity-30"
              animate={{ opacity: [0.2, 0.4, 0.2], scale: [1, 1.1, 1] }}
              transition={{ duration: 4, repeat: animationConfig.repeat, ease: "easeInOut" }}
            />
          ) : (
            <div className="absolute inset-0 bg-[#ffc327] rounded-2xl blur-3xl -z-10 opacity-30" />
          )}
        </motion.div>
      </div>

      {/* Logos des plateformes - orbite conditionnelle */}
      {isInView && animationConfig.orbitDuration > 0 ? (
        visiblePlatforms.map((platform, index) => {
          const pos = orbitalPositions[index];
          return (
            <motion.div
              key={platform.name}
              className="absolute left-1/2 top-1/2 z-10"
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
                  scale: [0, 1.2, 1, 0],
                  opacity: [0, 1, 1, 0],
                }}
                transition={{
                  duration: 10,
                  repeat: animationConfig.repeat,
                  ease: "easeInOut",
                  delay: index * (motionLevel === 'reduced' ? 1.2 : 0.8),
                  times: [0, 0.25, 0.75, 1],
                }}
              >
                <motion.div
                  className="relative -translate-x-1/2 -translate-y-1/2"
                  animate={{ rotate: -360 }}
                  transition={{ duration: animationConfig.orbitDuration, repeat: animationConfig.repeat, ease: "linear" }}
                >
                  <div
                    className="w-16 h-16 flex items-center justify-center rounded-2xl bg-[#1a1a24] border-2 border-[#ffc327] shadow-lg relative"
                    style={{ boxShadow: "0 0 30px rgba(255, 195, 39, 0.5)" }}
                  >
                    <platform.Icon className="w-8 h-8 text-[#ffc327]" />
                    <div className="absolute inset-0 bg-[#ffc327] rounded-2xl blur-xl opacity-30 -z-10" />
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
              <div className="w-16 h-16 flex items-center justify-center rounded-2xl bg-[#1a1a24] border-2 border-[#ffc327] shadow-lg">
                <platform.Icon className="w-8 h-8 text-[#ffc327]" />
              </div>
            </div>
          );
        })
      )}

      {/* Texte "1 post = 12 platforms" */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.5, duration: 1 }}
        className="absolute bottom-4 left-1/2 -translate-x-1/2"
      >
        {isInView && animationConfig.glowDuration > 0 ? (
          <motion.div
            animate={{ opacity: [0.6, 1, 0.6] }}
            transition={{ duration: 3, repeat: animationConfig.repeat, ease: "easeInOut" }}
            className="rounded-lg border border-[#ffc327]/30 bg-[#13131A]/90 px-6 py-3 backdrop-blur-sm"
          >
            <p className="text-base md:text-lg font-bold bg-gradient-to-r from-[#FFD700] via-[#ffc327] to-[#d4af37] bg-clip-text text-transparent whitespace-nowrap">
              1 post = 12 platforms
            </p>
          </motion.div>
        ) : (
          <div className="rounded-lg border border-[#ffc327]/30 bg-[#13131A]/90 px-6 py-3 backdrop-blur-sm">
            <p className="text-base md:text-lg font-bold bg-gradient-to-r from-[#FFD700] via-[#ffc327] to-[#d4af37] bg-clip-text text-transparent whitespace-nowrap">
              1 post = 12 platforms
            </p>
          </div>
        )}
      </motion.div>
    </div>
  );
}
