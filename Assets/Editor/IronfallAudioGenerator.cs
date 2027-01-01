using System;
using System.IO;
using UnityEditor;
using UnityEngine;

namespace IronfallAltspace.Editor
{
    /// <summary>
    /// Synthesizes crisp 16-bit PCM mono WAV files (44.1 kHz) with 5ms fade-in/fade-out envelopes
    /// directly to Assets/Audio/ for Ironfall Arena.
    /// </summary>
    public static class IronfallAudioGenerator
    {
        private const string OutputFolder = "Assets/Audio";
        private const int SampleRate = 44100;
        private const float FadeSeconds = 0.005f; // 5ms fade envelope

        [MenuItem("Ironfall Altspace/Generate Procedural Audio")]
        public static void GenerateAllAudio()
        {
            EnsureFolder(OutputFolder);

            WriteWav("carbine.wav", GenerateCarbine());
            WriteWav("launcher.wav", GenerateLauncher());
            WriteWav("titan_cannon.wav", GenerateTitanCannon());
            WriteWav("hitmarker.wav", GenerateHitmarker());
            WriteWav("kill_confirm.wav", GenerateKillConfirm());
            WriteWav("titanfall_boom.wav", GenerateTitanfallBoom());
            WriteWav("embark.wav", GenerateEmbark());
            WriteWav("ambient_foundry.wav", GenerateAmbientFoundry());

            // v13 + v14 Jaeger Bipedal Movement, Dash & Class Weapon Arsenal Audio
            WriteWav("jaeger_stomp.wav", GenerateJaegerStomp());
            WriteWav("jaeger_dash.wav", GenerateJaegerDash());
            WriteWav("weapon_pulse.wav", GenerateWeaponPulse());
            WriteWav("weapon_plasmacaster.wav", GenerateWeaponPlasmacaster());
            WriteWav("weapon_rotary.wav", GenerateWeaponRotary());
            WriteWav("weapon_missile_salvo.wav", GenerateWeaponMissileSalvo());

            // v15 + v16 Reactor Core Ultimate & Critical Weakpoint Audio
            WriteWav("core_ultimate.wav", GenerateCoreUltimate());
            WriteWav("weakpoint_crit.wav", GenerateWeakpointCrit());

            // v17 + v18 Orbital Sky-Drop, Pilot Jump-Pad & Hardpoint Capture Audio
            WriteWav("jaeger_drop_boom.wav", GenerateJaegerDropBoom());
            WriteWav("jump_pad.wav", GenerateJumpPad());
            WriteWav("hardpoint_capture.wav", GenerateHardpointCapture());

            // v19 + v20 Breach Boss Siren, Fuel Cell Explosion & Repair Bay Audio
            WriteWav("fuel_explosion.wav", GenerateFuelExplosion());
            WriteWav("repair_bay.wav", GenerateRepairBay());
            WriteWav("boss_siren.wav", GenerateBossSiren());

            // v23–v27 Chapter 1 Specialist Jaeger Weapons, Melee Clash & Nuclear Eject Audio
            WriteWav("railgun_crack.wav", GenerateRailgunCrack());
            WriteWav("sawblade_clash.wav", GenerateSawbladeClash());
            WriteWav("shield_dome.wav", GenerateShieldDome());
            WriteWav("nuclear_eject.wav", GenerateNuclearEject());
            WriteWav("doom_klaxon.wav", GenerateDoomKlaxon());

            // v28–v32 Chapter 2 "CONN-POD OS" Voice AI & Telemetry Chime Pack
            WriteWav("voice_handshake.wav", GenerateVoiceHandshake());
            WriteWav("voice_core_online.wav", GenerateVoiceCoreOnline());
            WriteWav("voice_shields_critical.wav", GenerateVoiceShieldsCritical());
            WriteWav("voice_eject_alert.wav", GenerateVoiceEjectAlert());

            // v33–v37 Chapter 3 Pilot Grapple, Rodeo Battery Steal, Tactical Gadgets & Monsoon Storm Audio
            WriteWav("grapple_zip.wav", GenerateGrappleZip());
            WriteWav("battery_rip.wav", GenerateBatteryRip());
            WriteWav("monsoon_thunder.wav", GenerateMonsoonThunder());
            WriteWav("gadget_deploy.wav", GenerateGadgetDeploy());

            // v38–v42 Chapter 4 Jaeger Duel Coliseum, Reactor Convoy & Underground Pilot Tunnel Audio
            WriteWav("duel_horn.wav", GenerateDuelHorn());
            WriteWav("convoy_engine.wav", GenerateConvoyEngine());
            WriteWav("tunnel_airlock.wav", GenerateTunnelAirlock());

            AssetDatabase.Refresh();
            Debug.Log("[IronfallAudioGenerator] Generated 38 procedural 16-bit PCM mono WAV clips in Assets/Audio/.");
        }

        private static void EnsureFolder(string path)
        {
            if (AssetDatabase.IsValidFolder(path)) return;
            string[] parts = path.Split('/');
            string current = parts[0];
            for (int i = 1; i < parts.Length; i++)
            {
                string next = current + "/" + parts[i];
                if (!AssetDatabase.IsValidFolder(next))
                {
                    AssetDatabase.CreateFolder(current, parts[i]);
                }
                current = next;
            }
        }

        // 1. carbine.wav — Crisp futuristic R-201 rifle crack
        private static float[] GenerateCarbine()
        {
            int count = (int)(SampleRate * 0.18f);
            float[] buf = new float[count];
            var rng = new System.Random(201);
            float phase = 0f;
            float lp = 0f;

            for (int i = 0; i < count; i++)
            {
                float t = i / (float)SampleRate;
                float freq = 240f * Mathf.Exp(-t * 28f) + 62f;
                phase += 2f * Mathf.PI * freq / SampleRate;

                float body = Mathf.Sin(phase) * Mathf.Exp(-t * 24f) * 0.72f;
                float white = (float)(rng.NextDouble() * 2.0 - 1.0);
                lp = lp * 0.68f + white * 0.32f;
                float crack = (white - lp * 0.4f) * Mathf.Exp(-t * 42f) * 0.85f;
                float bolt = Mathf.Sin(2f * Mathf.PI * 1850f * t) * Mathf.Exp(-Mathf.Abs(t - 0.045f) * 140f) * 0.18f;

                buf[i] = SoftClip((body + crack + bolt) * 1.45f);
            }
            return FinalizeClip(buf, 0.92f);
        }

        // 2. launcher.wav — Heavy magnetic MGL-4 grenade/rocket thump
        private static float[] GenerateLauncher()
        {
            int count = (int)(SampleRate * 0.45f);
            float[] buf = new float[count];
            var rng = new System.Random(404);
            float subPhase = 0f;
            float coilPhase = 0f;
            float lp = 0f;

            for (int i = 0; i < count; i++)
            {
                float t = i / (float)SampleRate;
                float subFreq = 145f * Mathf.Exp(-t * 11f) + 38f;
                subPhase += 2f * Mathf.PI * subFreq / SampleRate;
                float thump = Mathf.Sin(subPhase) * Mathf.Exp(-t * 7.5f) * 0.95f;

                float coilFreq = 780f * Mathf.Exp(-t * 6f) + 210f;
                coilPhase += 2f * Mathf.PI * coilFreq / SampleRate;
                float coil = Mathf.Sin(coilPhase) * Mathf.Exp(-t * 12f) * 0.28f;

                float white = (float)(rng.NextDouble() * 2.0 - 1.0);
                lp = lp * 0.84f + white * 0.16f;
                float whoosh = lp * Mathf.Exp(-t * 5.5f) * 0.65f;

                buf[i] = SoftClip((thump + coil + whoosh) * 1.35f);
            }
            return FinalizeClip(buf, 0.92f);
        }

        // 3. titan_cannon.wav — Heavy XO-16 Titan autocannon boom
        private static float[] GenerateTitanCannon()
        {
            int count = (int)(SampleRate * 0.36f);
            float[] buf = new float[count];
            var rng = new System.Random(1616);
            float phase = 0f;
            float lp = 0f;

            for (int i = 0; i < count; i++)
            {
                float t = i / (float)SampleRate;
                float freq = 115f * Mathf.Exp(-t * 14f) + 32f;
                phase += 2f * Mathf.PI * freq / SampleRate;

                float punch = Mathf.Sin(phase) * Mathf.Exp(-t * 9f) * 1.0f;
                float harmonics = Mathf.Sin(phase * 2.5f) * Mathf.Exp(-t * 18f) * 0.35f;

                float white = (float)(rng.NextDouble() * 2.0 - 1.0);
                lp = lp * 0.78f + white * 0.22f;
                float blast = lp * Mathf.Exp(-t * 11f) * 0.85f;
                float breech = Mathf.Sin(2f * Mathf.PI * 640f * t) * Mathf.Exp(-Mathf.Abs(t - 0.085f) * 85f) * 0.22f;

                buf[i] = SoftClip((punch + harmonics + blast + breech) * 1.55f);
            }
            return FinalizeClip(buf, 0.94f);
        }

        // 4. hitmarker.wav — Snappy Titanfall-style double-tick hitmarker
        private static float[] GenerateHitmarker()
        {
            int count = (int)(SampleRate * 0.075f);
            float[] buf = new float[count];
            var rng = new System.Random(777);

            for (int i = 0; i < count; i++)
            {
                float t = i / (float)SampleRate;
                float tick1 = (Mathf.Sin(2f * Mathf.PI * 2450f * t) + 0.5f * Mathf.Sin(2f * Mathf.PI * 3680f * t))
                              * Mathf.Exp(-t * 115f);
                float dt2 = t - 0.016f;
                float tick2 = dt2 > 0f
                    ? Mathf.Sin(2f * Mathf.PI * 3100f * dt2) * Mathf.Exp(-dt2 * 135f) * 0.65f
                    : 0f;
                float snap = (float)(rng.NextDouble() * 2.0 - 1.0) * Mathf.Exp(-t * 220f) * 0.35f;

                buf[i] = tick1 + tick2 + snap;
            }
            return FinalizeClip(buf, 0.90f);
        }

        // 5. kill_confirm.wav — Satisfying metallic ascending kill-confirm chime
        private static float[] GenerateKillConfirm()
        {
            int count = (int)(SampleRate * 0.24f);
            float[] buf = new float[count];
            var rng = new System.Random(909);

            for (int i = 0; i < count; i++)
            {
                float t = i / (float)SampleRate;
                float snap = (float)(rng.NextDouble() * 2.0 - 1.0) * Mathf.Exp(-t * 180f) * 0.45f;
                float tone1 = (Mathf.Sin(2f * Mathf.PI * 880f * t) + 0.35f * Mathf.Sin(2f * Mathf.PI * 1760f * t))
                              * Mathf.Exp(-t * 22f) * 0.65f;

                float dt = t - 0.045f;
                float tone2 = dt > 0f
                    ? (Mathf.Sin(2f * Mathf.PI * 1318.5f * dt) + 0.4f * Mathf.Sin(2f * Mathf.PI * 2637f * dt))
                      * Mathf.Exp(-dt * 14f) * 0.85f
                    : 0f;

                buf[i] = snap + tone1 + tone2;
            }
            return FinalizeClip(buf, 0.92f);
        }

        // 6. titanfall_boom.wav — Orbital Titan drop whoosh + seismic ground impact
        private static float[] GenerateTitanfallBoom()
        {
            int count = (int)(SampleRate * 1.85f);
            float[] buf = new float[count];
            var rng = new System.Random(7274);
            float impactTime = 0.28f;
            float subPhase = 0f;
            float whistlePhase = 0f;
            float lp = 0f;
            float lp2 = 0f;

            for (int i = 0; i < count; i++)
            {
                float t = i / (float)SampleRate;
                float white = (float)(rng.NextDouble() * 2.0 - 1.0);
                lp = lp * 0.88f + white * 0.12f;
                lp2 = lp2 * 0.95f + lp * 0.05f;

                float sample = 0f;
                if (t < impactTime)
                {
                    // Descending atmospheric re-entry whistle + wind rush
                    float u = t / impactTime;
                    float wFreq = Mathf.Lerp(1400f, 180f, u * u);
                    whistlePhase += 2f * Mathf.PI * wFreq / SampleRate;
                    sample += Mathf.Sin(whistlePhase) * u * 0.28f;
                    sample += lp * u * u * 0.45f;
                }
                else
                {
                    float dt = t - impactTime;
                    float subFreq = 98f * Mathf.Exp(-dt * 4.5f) + 24f;
                    subPhase += 2f * Mathf.PI * subFreq / SampleRate;

                    float slam = Mathf.Sin(subPhase) * Mathf.Exp(-dt * 2.2f) * 1.15f;
                    float shockNoise = lp * Mathf.Exp(-dt * 3.8f) * 0.90f;
                    float rumble = lp2 * Mathf.Exp(-dt * 1.6f) * 0.75f;
                    float metallicGroan = Mathf.Sin(2f * Mathf.PI * (142f - dt * 28f) * dt)
                                          * Mathf.Exp(-dt * 4.5f) * 0.30f;

                    sample = slam + shockNoise + rumble + metallicGroan;
                }

                buf[i] = SoftClip(sample * 1.35f);
            }
            return FinalizeClip(buf, 0.95f);
        }

        // 7. embark.wav — Hydraulic hatch seal + servo spin-up + cockpit HUD boot chime
        private static float[] GenerateEmbark()
        {
            int count = (int)(SampleRate * 1.15f);
            float[] buf = new float[count];
            var rng = new System.Random(5150);
            float servoPhase = 0f;
            float lp = 0f;

            for (int i = 0; i < count; i++)
            {
                float t = i / (float)SampleRate;
                float white = (float)(rng.NextDouble() * 2.0 - 1.0);
                lp = lp * 0.85f + white * 0.15f;

                // Heavy hatch slam at t=0.06s
                float dtHatch = t - 0.06f;
                float hatch = dtHatch > 0f
                    ? (Mathf.Sin(2f * Mathf.PI * 68f * dtHatch) * 0.9f + lp * 0.6f) * Mathf.Exp(-dtHatch * 12f)
                    : 0f;

                // Hydraulic servo ramp 0.15s..0.70s
                float servoEnv = Mathf.Clamp01((t - 0.12f) * 6f) * Mathf.Clamp01((0.75f - t) * 5f);
                float servoFreq = Mathf.Lerp(170f, 540f, Mathf.Clamp01((t - 0.12f) / 0.58f));
                servoPhase += 2f * Mathf.PI * servoFreq / SampleRate;
                float servo = (Mathf.Sin(servoPhase) * 0.35f + Mathf.Sin(servoPhase * 2f) * 0.12f) * servoEnv;

                // 3-note HUD bootup chime (C5 -> E5 -> C6) starting at 0.58s
                float chime = 0f;
                chime += BootTone(t, 0.58f, 523.25f, 0.35f);
                chime += BootTone(t, 0.70f, 659.25f, 0.38f);
                chime += BootTone(t, 0.82f, 1046.50f, 0.45f);

                buf[i] = SoftClip((hatch + servo + chime) * 1.25f);
            }
            return FinalizeClip(buf, 0.90f);
        }

        private static float BootTone(float t, float start, float freq, float amp)
        {
            float dt = t - start;
            if (dt < 0f) return 0f;
            return (Mathf.Sin(2f * Mathf.PI * freq * dt) + 0.25f * Mathf.Sin(2f * Mathf.PI * freq * 2f * dt))
                   * Mathf.Exp(-dt * 10f) * amp;
        }

        // 8. ambient_foundry.wav — 6.0s industrial Frontier Foundry reactor hum & air bed
        private static float[] GenerateAmbientFoundry()
        {
            const float duration = 6.0f;
            int count = (int)(SampleRate * duration);
            float[] buf = new float[count];
            var rng = new System.Random(8080);

            // Pre-generate filtered air bed
            float[] air = new float[count];
            float lp1 = 0f;
            float lp2 = 0f;
            for (int i = 0; i < count; i++)
            {
                float w = (float)(rng.NextDouble() * 2.0 - 1.0);
                lp1 = lp1 * 0.92f + w * 0.08f;
                lp2 = lp2 * 0.985f + lp1 * 0.015f;
                air[i] = lp2;
            }

            for (int i = 0; i < count; i++)
            {
                float t = i / (float)SampleRate;
                // Integer-cycle frequencies over 6.0s for seamless looping
                float lfo = 0.85f + 0.15f * Mathf.Sin(2f * Mathf.PI * (2f / duration) * t);
                float hum = Mathf.Sin(2f * Mathf.PI * 55f * t) * 0.36f
                          + Mathf.Sin(2f * Mathf.PI * 110f * t) * 0.20f * lfo
                          + Mathf.Sin(2f * Mathf.PI * 165f * t) * 0.09f
                          + Mathf.Sin(2f * Mathf.PI * 220f * t) * 0.04f * lfo;

                float vent = air[i] * 1.35f;
                buf[i] = hum + vent;
            }

            return FinalizeClip(buf, 0.55f);
        }

        // 9. jaeger_stomp.wav — 2.0s seamless deep bass hydraulic bipedal gait loop (2 heavy footfalls)
        private static float[] GenerateJaegerStomp()
        {
            const float duration = 2.0f;
            int count = (int)(SampleRate * duration);
            float[] buf = new float[count];
            var rng = new System.Random(1301);
            float lp = 0f;

            for (int i = 0; i < count; i++)
            {
                float t = i / (float)SampleRate;
                float white = (float)(rng.NextDouble() * 2.0 - 1.0);
                lp = lp * 0.90f + white * 0.10f;

                float stepT = t % 1.0f; // 1 heavy Jaeger stride per second
                float subFreq = 68f * Mathf.Exp(-stepT * 9f) + 26f;
                float thud = Mathf.Sin(2f * Mathf.PI * subFreq * stepT) * Mathf.Exp(-stepT * 6.5f) * 1.1f;
                float clank = Mathf.Sin(2f * Mathf.PI * 195f * stepT) * Mathf.Exp(-stepT * 24f) * 0.30f;
                float hydraulic = lp * Mathf.Clamp01((stepT - 0.18f) * 8f) * Mathf.Exp(-Mathf.Max(0f, stepT - 0.25f) * 6f) * 0.35f;

                buf[i] = SoftClip((thud + clank + hydraulic) * 1.3f);
            }
            return FinalizeClip(buf, 0.90f);
        }

        // 10. jaeger_dash.wav — Twin plasma thruster ignition roar + sub-bass surge
        private static float[] GenerateJaegerDash()
        {
            int count = (int)(SampleRate * 0.65f);
            float[] buf = new float[count];
            var rng = new System.Random(1302);
            float lp = 0f;
            float phase = 0f;

            for (int i = 0; i < count; i++)
            {
                float t = i / (float)SampleRate;
                float white = (float)(rng.NextDouble() * 2.0 - 1.0);
                lp = lp * 0.78f + white * 0.22f;

                float freq = 120f + 280f * Mathf.Exp(-t * 5.5f);
                phase += 2f * Mathf.PI * freq / SampleRate;
                float env = Mathf.Clamp01(t * 28f) * Mathf.Exp(-t * 3.8f);
                float roar = (lp * 0.85f + Mathf.Sin(phase) * 0.45f) * env;
                float ignite = Mathf.Sin(2f * Mathf.PI * 52f * t) * Mathf.Exp(-t * 10f) * 0.85f;

                buf[i] = SoftClip((roar + ignite) * 1.4f);
            }
            return FinalizeClip(buf, 0.94f);
        }

        // 11. weapon_pulse.wav — Strider Twin Plasma Pulse Repeaters (3-shot cyan burst)
        private static float[] GenerateWeaponPulse()
        {
            int count = (int)(SampleRate * 0.30f);
            float[] buf = new float[count];
            var rng = new System.Random(1401);

            for (int i = 0; i < count; i++)
            {
                float t = i / (float)SampleRate;
                float sample = 0f;
                for (int p = 0; p < 3; p++)
                {
                    float dt = t - p * 0.085f;
                    if (dt < 0f || dt > 0.09f) continue;
                    float f = 1480f * Mathf.Exp(-dt * 26f) + 320f;
                    float zap = (Mathf.Sin(2f * Mathf.PI * f * dt) + 0.4f * Mathf.Sin(2f * Mathf.PI * f * 1.5f * dt)) * Mathf.Exp(-dt * 32f);
                    float snap = (float)(rng.NextDouble() * 2.0 - 1.0) * Mathf.Exp(-dt * 95f) * 0.35f;
                    sample += zap + snap;
                }
                buf[i] = SoftClip(sample * 1.35f);
            }
            return FinalizeClip(buf, 0.92f);
        }

        // 12. weapon_plasmacaster.wav — Vanguard I-19 Plasmacaster (heavy charged teal plasma bolt)
        private static float[] GenerateWeaponPlasmacaster()
        {
            int count = (int)(SampleRate * 0.55f);
            float[] buf = new float[count];
            var rng = new System.Random(1402);
            float lp = 0f;
            float phase = 0f;

            for (int i = 0; i < count; i++)
            {
                float t = i / (float)SampleRate;
                float white = (float)(rng.NextDouble() * 2.0 - 1.0);
                lp = lp * 0.80f + white * 0.20f;

                float sample = 0f;
                if (t < 0.09f)
                {
                    float u = t / 0.09f;
                    float f = Mathf.Lerp(320f, 1650f, u * u);
                    phase += 2f * Mathf.PI * f / SampleRate;
                    sample = Mathf.Sin(phase) * u * 0.65f;
                }
                else
                {
                    float dt = t - 0.09f;
                    float f = 420f * Mathf.Exp(-dt * 9f) + 46f;
                    phase += 2f * Mathf.PI * f / SampleRate;
                    float blast = Mathf.Sin(phase) * Mathf.Exp(-dt * 6.5f) * 1.05f;
                    float plasma = (Mathf.Sin(phase * 2.5f) * 0.38f + lp * 0.72f) * Mathf.Exp(-dt * 8.5f);
                    sample = blast + plasma;
                }
                buf[i] = SoftClip(sample * 1.4f);
            }
            return FinalizeClip(buf, 0.94f);
        }

        // 13. weapon_rotary.wav — Colossus 6-Barrel Rotary Autocannon (5-round rapid burst)
        private static float[] GenerateWeaponRotary()
        {
            int count = (int)(SampleRate * 0.48f);
            float[] buf = new float[count];
            var rng = new System.Random(1403);
            float lp = 0f;

            for (int i = 0; i < count; i++)
            {
                float t = i / (float)SampleRate;
                float white = (float)(rng.NextDouble() * 2.0 - 1.0);
                lp = lp * 0.75f + white * 0.25f;

                float sample = 0f;
                for (int r = 0; r < 5; r++)
                {
                    float dt = t - r * 0.078f;
                    if (dt < 0f || dt > 0.11f) continue;
                    float f = 140f * Mathf.Exp(-dt * 22f) + 38f;
                    float punch = Mathf.Sin(2f * Mathf.PI * f * dt) * Mathf.Exp(-dt * 20f) * 0.95f;
                    float bark = lp * Mathf.Exp(-dt * 28f) * 0.78f;
                    sample += punch + bark;
                }
                buf[i] = SoftClip(sample * 1.45f);
            }
            return FinalizeClip(buf, 0.94f);
        }

        // 14. weapon_missile_salvo.wav — 6-Tube Micro-Missile Salvo / Ordnance Launch
        private static float[] GenerateWeaponMissileSalvo()
        {
            int count = (int)(SampleRate * 0.95f);
            float[] buf = new float[count];
            var rng = new System.Random(1404);
            float lp = 0f;

            for (int i = 0; i < count; i++)
            {
                float t = i / (float)SampleRate;
                float white = (float)(rng.NextDouble() * 2.0 - 1.0);
                lp = lp * 0.84f + white * 0.16f;

                float sample = 0f;
                for (int m = 0; m < 6; m++)
                {
                    float dt = t - m * 0.095f;
                    if (dt < 0f || dt > 0.35f) continue;
                    float pop = Mathf.Sin(2f * Mathf.PI * (180f - dt * 220f) * dt) * Mathf.Exp(-dt * 24f) * 0.55f;
                    float whoosh = lp * Mathf.Clamp01(dt * 30f) * Mathf.Exp(-dt * 7.5f) * 0.65f;
                    float whistle = Mathf.Sin(2f * Mathf.PI * (920f + m * 65f) * dt) * Mathf.Exp(-dt * 14f) * 0.18f;
                    sample += pop + whoosh + whistle;
                }
                buf[i] = SoftClip(sample * 1.3f);
            }
            return FinalizeClip(buf, 0.93f);
        }

        // 15. core_ultimate.wav — Massive nuclear reactor turbine spin-up + seismic sub-bass core surge
        private static float[] GenerateCoreUltimate()
        {
            int count = (int)(SampleRate * 1.65f);
            float[] buf = new float[count];
            var rng = new System.Random(1601);
            float lp = 0f;
            float turbinePhase = 0f;
            float subPhase = 0f;

            for (int i = 0; i < count; i++)
            {
                float t = i / (float)SampleRate;
                float white = (float)(rng.NextDouble() * 2.0 - 1.0);
                lp = lp * 0.86f + white * 0.14f;

                float sample = 0f;
                if (t < 0.42f)
                {
                    float u = t / 0.42f;
                    float freq = Mathf.Lerp(160f, 1420f, u * u);
                    turbinePhase += 2f * Mathf.PI * freq / SampleRate;
                    sample = (Mathf.Sin(turbinePhase) * 0.65f + Mathf.Sin(turbinePhase * 1.5f) * 0.30f) * (0.25f + 0.75f * u);
                }
                else
                {
                    float dt = t - 0.42f;
                    float subF = 110f * Mathf.Exp(-dt * 3.8f) + 28f;
                    subPhase += 2f * Mathf.PI * subF / SampleRate;
                    float drop = Mathf.Sin(subPhase) * Mathf.Exp(-dt * 1.8f) * 1.15f;
                    float roar = lp * Mathf.Exp(-dt * 2.4f) * 0.85f;
                    float shimmer = Mathf.Sin(2f * Mathf.PI * (660f + 120f * Mathf.Sin(dt * 18f)) * dt) * Mathf.Exp(-dt * 3.2f) * 0.32f;
                    sample = drop + roar + shimmer;
                }
                buf[i] = SoftClip(sample * 1.35f);
            }
            return FinalizeClip(buf, 0.95f);
        }

        // 16. weakpoint_crit.wav — High-energy armor-shatter + crystalline critical hit chime
        private static float[] GenerateWeakpointCrit()
        {
            int count = (int)(SampleRate * 0.32f);
            float[] buf = new float[count];
            var rng = new System.Random(1602);

            for (int i = 0; i < count; i++)
            {
                float t = i / (float)SampleRate;
                float shatter = (float)(rng.NextDouble() * 2.0 - 1.0) * Mathf.Exp(-t * 65f) * 0.55f;
                float chime1 = (Mathf.Sin(2f * Mathf.PI * 1568f * t) + 0.4f * Mathf.Sin(2f * Mathf.PI * 3136f * t)) * Mathf.Exp(-t * 16f) * 0.70f;
                float dt = t - 0.04f;
                float chime2 = dt > 0f
                    ? (Mathf.Sin(2f * Mathf.PI * 2349f * dt) + 0.35f * Mathf.Sin(2f * Mathf.PI * 4698f * dt)) * Mathf.Exp(-dt * 12f) * 0.85f
                    : 0f;
                buf[i] = SoftClip((shatter + chime1 + chime2) * 1.25f);
            }
            return FinalizeClip(buf, 0.92f);
        }

        // 17. jaeger_drop_boom.wav — Orbital sonic boom + ground shockwave impact
        private static float[] GenerateJaegerDropBoom()
        {
            int count = (int)(SampleRate * 1.75f);
            float[] buf = new float[count];
            var rng = new System.Random(1701);
            float lp = 0f;
            float phase = 0f;

            for (int i = 0; i < count; i++)
            {
                float t = i / (float)SampleRate;
                float white = (float)(rng.NextDouble() * 2.0 - 1.0);
                lp = lp * 0.87f + white * 0.13f;

                float sample = 0f;
                if (t < 0.24f)
                {
                    float u = t / 0.24f;
                    float f = Mathf.Lerp(1800f, 160f, u * u);
                    phase += 2f * Mathf.PI * f / SampleRate;
                    sample = Mathf.Sin(phase) * u * 0.35f + lp * u * u * 0.50f;
                }
                else
                {
                    float dt = t - 0.24f;
                    float f = 105f * Mathf.Exp(-dt * 4.2f) + 22f;
                    phase += 2f * Mathf.PI * f / SampleRate;
                    sample = Mathf.Sin(phase) * Mathf.Exp(-dt * 2.0f) * 1.2f + lp * Mathf.Exp(-dt * 3.2f) * 0.92f;
                }
                buf[i] = SoftClip(sample * 1.35f);
            }
            return FinalizeClip(buf, 0.95f);
        }

        // 18. jump_pad.wav — Pneumatic vertical boost launch + ascending plasma sweep
        private static float[] GenerateJumpPad()
        {
            int count = (int)(SampleRate * 0.50f);
            float[] buf = new float[count];
            var rng = new System.Random(1702);
            float lp = 0f;
            float phase = 0f;

            for (int i = 0; i < count; i++)
            {
                float t = i / (float)SampleRate;
                float white = (float)(rng.NextDouble() * 2.0 - 1.0);
                lp = lp * 0.80f + white * 0.20f;

                float f = Mathf.Lerp(210f, 1280f, Mathf.Clamp01(t / 0.35f));
                phase += 2f * Mathf.PI * f / SampleRate;
                float env = Mathf.Clamp01(t * 45f) * Mathf.Exp(-t * 5.2f);
                float thump = Mathf.Sin(2f * Mathf.PI * 82f * t) * Mathf.Exp(-t * 16f) * 0.8f;
                buf[i] = SoftClip((Mathf.Sin(phase) * 0.55f + lp * 0.55f) * env + thump);
            }
            return FinalizeClip(buf, 0.92f);
        }

        // 19. hardpoint_capture.wav — Triumphant 3-note tactical zone lock chime
        private static float[] GenerateHardpointCapture()
        {
            int count = (int)(SampleRate * 0.65f);
            float[] buf = new float[count];
            for (int i = 0; i < count; i++)
            {
                float t = i / (float)SampleRate;
                float s = BootTone(t, 0.00f, 523.25f, 0.50f)
                        + BootTone(t, 0.11f, 659.25f, 0.55f)
                        + BootTone(t, 0.22f, 1046.50f, 0.72f);
                buf[i] = SoftClip(s * 1.2f);
            }
            return FinalizeClip(buf, 0.92f);
        }

        // 20. fuel_explosion.wav — Deep concussive plasma fuel cell detonation
        private static float[] GenerateFuelExplosion()
        {
            int count = (int)(SampleRate * 1.15f);
            float[] buf = new float[count];
            var rng = new System.Random(2001);
            float lp = 0f;
            float phase = 0f;

            for (int i = 0; i < count; i++)
            {
                float t = i / (float)SampleRate;
                float white = (float)(rng.NextDouble() * 2.0 - 1.0);
                lp = lp * 0.85f + white * 0.15f;

                float f = 130f * Mathf.Exp(-t * 5.2f) + 26f;
                phase += 2f * Mathf.PI * f / SampleRate;
                float blast = Mathf.Sin(phase) * Mathf.Exp(-t * 3.0f) * 1.15f;
                float roar = lp * Mathf.Exp(-t * 3.6f) * 0.95f;
                float crackle = white * Mathf.Exp(-t * 18f) * 0.55f;
                buf[i] = SoftClip((blast + roar + crackle) * 1.4f);
            }
            return FinalizeClip(buf, 0.95f);
        }

        // 21. repair_bay.wav — Sci-fi nanite repair hum + ascending shield-restore shimmer
        private static float[] GenerateRepairBay()
        {
            int count = (int)(SampleRate * 0.85f);
            float[] buf = new float[count];
            float phase = 0f;

            for (int i = 0; i < count; i++)
            {
                float t = i / (float)SampleRate;
                float f = Mathf.Lerp(260f, 880f, t / 0.85f);
                phase += 2f * Mathf.PI * f / SampleRate;
                float shimmer = (Mathf.Sin(phase) * 0.55f + Mathf.Sin(phase * 1.5f) * 0.25f) * Mathf.Clamp01(t * 15f) * Mathf.Exp(-t * 2.2f);
                float chime = BootTone(t, 0.35f, 1046.5f, 0.45f) + BootTone(t, 0.52f, 1318.5f, 0.50f);
                buf[i] = SoftClip((shimmer + chime) * 1.25f);
            }
            return FinalizeClip(buf, 0.90f);
        }

        // 22. boss_siren.wav — Pacific Rim Kaiju/Breach two-tone deep foghorn klaxon
        private static float[] GenerateBossSiren()
        {
            int count = (int)(SampleRate * 1.80f);
            float[] buf = new float[count];
            float phase = 0f;

            for (int i = 0; i < count; i++)
            {
                float t = i / (float)SampleRate;
                float hornF = t < 0.90f ? Mathf.Lerp(118f, 92f, t / 0.90f) : Mathf.Lerp(112f, 76f, (t - 0.90f) / 0.90f);
                phase += 2f * Mathf.PI * hornF / SampleRate;
                float env = t < 0.90f
                    ? Mathf.Clamp01(t * 18f) * Mathf.Clamp01((0.86f - t) * 14f)
                    : Mathf.Clamp01((t - 0.94f) * 18f) * Mathf.Clamp01((1.78f - t) * 10f);
                float brass = (Mathf.Sin(phase) + 0.55f * Mathf.Sin(phase * 2f) + 0.35f * Mathf.Sin(phase * 3f) + 0.20f * Mathf.Sin(phase * 4f)) * env;
                buf[i] = SoftClip(brass * 1.35f);
            }
            return FinalizeClip(buf, 0.95f);
        }

        // 23. railgun_crack.wav — Phantom Electromagnetic Railgun supersonic whip-crack
        private static float[] GenerateRailgunCrack()
        {
            int count = (int)(SampleRate * 0.55f);
            float[] buf = new float[count];
            var rng = new System.Random(2301);
            float phase = 0f;

            for (int i = 0; i < count; i++)
            {
                float t = i / (float)SampleRate;
                float white = (float)(rng.NextDouble() * 2.0 - 1.0);
                float f = 2200f * Mathf.Exp(-t * 18f) + 95f;
                phase += 2f * Mathf.PI * f / SampleRate;
                float whip = Mathf.Sin(phase) * Mathf.Exp(-t * 10f) * 1.1f;
                float snap = white * Mathf.Exp(-t * 36f) * 0.95f;
                float ring = Mathf.Sin(2f * Mathf.PI * 1420f * t) * Mathf.Exp(-t * 8f) * 0.25f;
                buf[i] = SoftClip((whip + snap + ring) * 1.45f);
            }
            return FinalizeClip(buf, 0.95f);
        }

        // 24. sawblade_clash.wav — Typhoon-X rotary plasma saw-blade metallic shriek & impact
        private static float[] GenerateSawbladeClash()
        {
            int count = (int)(SampleRate * 0.65f);
            float[] buf = new float[count];
            var rng = new System.Random(2401);
            float phase = 0f;

            for (int i = 0; i < count; i++)
            {
                float t = i / (float)SampleRate;
                float white = (float)(rng.NextDouble() * 2.0 - 1.0);
                float f = 460f + 220f * Mathf.Sin(2f * Mathf.PI * 24f * t);
                phase += 2f * Mathf.PI * f / SampleRate;
                float saw = (Mathf.Sin(phase) + 0.5f * Mathf.Sin(phase * 2f) + 0.35f * Mathf.Sin(phase * 3f)) * Mathf.Exp(-t * 4.5f);
                float sparks = white * Mathf.Exp(-t * 14f) * 0.65f;
                float thud = Mathf.Sin(2f * Mathf.PI * 75f * t) * Mathf.Exp(-t * 12f) * 0.85f;
                buf[i] = SoftClip((saw * 0.7f + sparks + thud) * 1.35f);
            }
            return FinalizeClip(buf, 0.94f);
        }

        // 25. shield_dome.wav — Aegis-Prime Energy Dome deploy resonance hum
        private static float[] GenerateShieldDome()
        {
            int count = (int)(SampleRate * 0.90f);
            float[] buf = new float[count];
            float phase = 0f;

            for (int i = 0; i < count; i++)
            {
                float t = i / (float)SampleRate;
                float f = Mathf.Lerp(140f, 520f, Mathf.Clamp01(t / 0.30f));
                phase += 2f * Mathf.PI * f / SampleRate;
                float env = Mathf.Clamp01(t * 25f) * Mathf.Exp(-t * 2.6f);
                float hum = (Mathf.Sin(phase) * 0.6f + Mathf.Sin(phase * 2.0f) * 0.3f + Mathf.Sin(phase * 3.0f) * 0.15f) * env;
                buf[i] = SoftClip(hum * 1.35f);
            }
            return FinalizeClip(buf, 0.92f);
        }

        // 26. nuclear_eject.wav — Rising meltdown whine + catastrophic nuclear detonation shockwave
        private static float[] GenerateNuclearEject()
        {
            int count = (int)(SampleRate * 2.00f);
            float[] buf = new float[count];
            var rng = new System.Random(2601);
            float lp = 0f;
            float phase = 0f;

            for (int i = 0; i < count; i++)
            {
                float t = i / (float)SampleRate;
                float white = (float)(rng.NextDouble() * 2.0 - 1.0);
                lp = lp * 0.88f + white * 0.12f;

                float sample = 0f;
                if (t < 0.55f)
                {
                    float u = t / 0.55f;
                    float f = Mathf.Lerp(220f, 2200f, u * u);
                    phase += 2f * Mathf.PI * f / SampleRate;
                    sample = Mathf.Sin(phase) * (0.25f + 0.75f * u);
                }
                else
                {
                    float dt = t - 0.55f;
                    float f = 92f * Mathf.Exp(-dt * 3.2f) + 20f;
                    phase += 2f * Mathf.PI * f / SampleRate;
                    sample = Mathf.Sin(phase) * Mathf.Exp(-dt * 1.4f) * 1.25f + lp * Mathf.Exp(-dt * 2.0f) * 1.05f;
                }
                buf[i] = SoftClip(sample * 1.45f);
            }
            return FinalizeClip(buf, 0.96f);
        }

        // 27. doom_klaxon.wav — Urgent double-pulse cockpit critical hull warning klaxon
        private static float[] GenerateDoomKlaxon()
        {
            int count = (int)(SampleRate * 0.80f);
            float[] buf = new float[count];
            for (int i = 0; i < count; i++)
            {
                float t = i / (float)SampleRate;
                float pulse = (t < 0.30f || (t > 0.42f && t < 0.72f)) ? 1f : 0f;
                float tone = (Mathf.Sin(2f * Mathf.PI * 640f * t) + 0.45f * Mathf.Sin(2f * Mathf.PI * 960f * t)) * pulse;
                buf[i] = SoftClip(tone * 1.25f);
            }
            return FinalizeClip(buf, 0.92f);
        }

        // 28. voice_handshake.wav — Neural Drift dual-pilot lock-in harmonic chord
        private static float[] GenerateVoiceHandshake()
        {
            int count = (int)(SampleRate * 0.95f);
            float[] buf = new float[count];
            for (int i = 0; i < count; i++)
            {
                float t = i / (float)SampleRate;
                float s = BootTone(t, 0.00f, 392.0f, 0.45f)
                        + BootTone(t, 0.14f, 523.25f, 0.50f)
                        + BootTone(t, 0.28f, 659.25f, 0.55f)
                        + BootTone(t, 0.42f, 1046.5f, 0.65f);
                buf[i] = SoftClip(s * 1.25f);
            }
            return FinalizeClip(buf, 0.92f);
        }

        // 29. voice_core_online.wav — Reactor Core ready triumphant rising triad
        private static float[] GenerateVoiceCoreOnline()
        {
            int count = (int)(SampleRate * 0.80f);
            float[] buf = new float[count];
            for (int i = 0; i < count; i++)
            {
                float t = i / (float)SampleRate;
                float s = BootTone(t, 0.00f, 587.33f, 0.50f)
                        + BootTone(t, 0.15f, 880.0f, 0.60f)
                        + BootTone(t, 0.30f, 1174.66f, 0.72f);
                buf[i] = SoftClip(s * 1.25f);
            }
            return FinalizeClip(buf, 0.92f);
        }

        // 30. voice_shields_critical.wav — Urgent cockpit shields-critical warning cadence
        private static float[] GenerateVoiceShieldsCritical()
        {
            int count = (int)(SampleRate * 0.85f);
            float[] buf = new float[count];
            for (int i = 0; i < count; i++)
            {
                float t = i / (float)SampleRate;
                float p = ((t % 0.26f) < 0.14f) ? 1f : 0f;
                float f = (t < 0.42f) ? 740f : 587f;
                float s = (Mathf.Sin(2f * Mathf.PI * f * t) + 0.4f * Mathf.Sin(2f * Mathf.PI * f * 1.5f * t)) * p;
                buf[i] = SoftClip(s * 1.2f);
            }
            return FinalizeClip(buf, 0.91f);
        }

        // 31. voice_eject_alert.wav — Rapid ejection countdown alert klaxon
        private static float[] GenerateVoiceEjectAlert()
        {
            int count = (int)(SampleRate * 0.95f);
            float[] buf = new float[count];
            for (int i = 0; i < count; i++)
            {
                float t = i / (float)SampleRate;
                float p = ((t % 0.18f) < 0.10f) ? 1f : 0f;
                float f = Mathf.Lerp(820f, 1240f, (t % 0.18f) / 0.18f);
                float s = (Mathf.Sin(2f * Mathf.PI * f * t) + 0.35f * Mathf.Sin(2f * Mathf.PI * f * 2f * t)) * p;
                buf[i] = SoftClip(s * 1.25f);
            }
            return FinalizeClip(buf, 0.93f);
        }

        // 32. grapple_zip.wav — High-tension mechanical grapple reel zip + magnetic latch
        private static float[] GenerateGrappleZip()
        {
            int count = (int)(SampleRate * 0.55f);
            float[] buf = new float[count];
            var rng = new System.Random(3201);
            float phase = 0f;
            for (int i = 0; i < count; i++)
            {
                float t = i / (float)SampleRate;
                float f = Mathf.Lerp(520f, 2100f, Mathf.Clamp01(t / 0.40f));
                phase += 2f * Mathf.PI * f / SampleRate;
                float zip = (Mathf.Sin(phase) * 0.45f + (float)(rng.NextDouble() * 2.0 - 1.0) * 0.25f) * Mathf.Exp(-t * 3.8f);
                float latch = t > 0.04f && t < 0.09f ? Mathf.Sin(2f * Mathf.PI * 1240f * t) * 0.7f : 0f;
                buf[i] = SoftClip((zip + latch) * 1.3f);
            }
            return FinalizeClip(buf, 0.92f);
        }

        // 33. battery_rip.wav — Heavy nuclear power cell wrench + plasma arc discharge
        private static float[] GenerateBatteryRip()
        {
            int count = (int)(SampleRate * 0.75f);
            float[] buf = new float[count];
            var rng = new System.Random(3301);
            for (int i = 0; i < count; i++)
            {
                float t = i / (float)SampleRate;
                float clank = Mathf.Sin(2f * Mathf.PI * (240f - t * 140f) * t) * Mathf.Exp(-t * 10f) * 0.95f;
                float arc = (float)(rng.NextDouble() * 2.0 - 1.0) * Mathf.Exp(-Mathf.Abs(t - 0.18f) * 16f) * 0.75f;
                float chime = BootTone(t, 0.28f, 987.77f, 0.55f) + BootTone(t, 0.40f, 1479.98f, 0.65f);
                buf[i] = SoftClip((clank + arc + chime) * 1.3f);
            }
            return FinalizeClip(buf, 0.93f);
        }

        // 34. monsoon_thunder.wav — Rolling Shatterdome storm thunderclap + deep sub-bass rumble
        private static float[] GenerateMonsoonThunder()
        {
            int count = (int)(SampleRate * 2.20f);
            float[] buf = new float[count];
            var rng = new System.Random(3401);
            float lp1 = 0f, lp2 = 0f;
            for (int i = 0; i < count; i++)
            {
                float t = i / (float)SampleRate;
                float w = (float)(rng.NextDouble() * 2.0 - 1.0);
                lp1 = lp1 * 0.92f + w * 0.08f;
                lp2 = lp2 * 0.985f + lp1 * 0.015f;
                float crack = lp1 * Mathf.Exp(-t * 5.5f) * 1.25f;
                float roll = lp2 * (0.65f + 0.35f * Mathf.Sin(2f * Mathf.PI * 1.8f * t)) * Mathf.Exp(-t * 1.1f) * 2.8f;
                buf[i] = SoftClip((crack + roll) * 1.35f);
            }
            return FinalizeClip(buf, 0.94f);
        }

        // 35. gadget_deploy.wav — A-Wall hardlight shield & sentry turret activation hum
        private static float[] GenerateGadgetDeploy()
        {
            int count = (int)(SampleRate * 0.60f);
            float[] buf = new float[count];
            for (int i = 0; i < count; i++)
            {
                float t = i / (float)SampleRate;
                float s = BootTone(t, 0.00f, 440f, 0.50f)
                        + BootTone(t, 0.09f, 659.25f, 0.55f)
                        + BootTone(t, 0.18f, 880f, 0.65f);
                buf[i] = SoftClip(s * 1.25f);
            }
            return FinalizeClip(buf, 0.91f);
        }

        // 36. duel_horn.wav — Coliseum 3-2-1 start brass horn fanfare
        private static float[] GenerateDuelHorn()
        {
            int count = (int)(SampleRate * 1.40f);
            float[] buf = new float[count];
            for (int i = 0; i < count; i++)
            {
                float t = i / (float)SampleRate;
                float s = BootTone(t, 0.00f, 220f, 0.55f)
                        + BootTone(t, 0.35f, 220f, 0.55f)
                        + BootTone(t, 0.70f, 440f, 0.85f)
                        + BootTone(t, 0.70f, 659.25f, 0.45f);
                buf[i] = SoftClip(s * 1.3f);
            }
            return FinalizeClip(buf, 0.94f);
        }

        // 37. convoy_engine.wav — Heavy 16m Nuclear Convoy Crawler deep turbine hum
        private static float[] GenerateConvoyEngine()
        {
            int count = (int)(SampleRate * 2.00f);
            float[] buf = new float[count];
            var rng = new System.Random(3701);
            float lp = 0f;
            for (int i = 0; i < count; i++)
            {
                float t = i / (float)SampleRate;
                float w = (float)(rng.NextDouble() * 2.0 - 1.0);
                lp = lp * 0.94f + w * 0.06f;
                float hum = Mathf.Sin(2f * Mathf.PI * 44f * t) * 0.6f + Mathf.Sin(2f * Mathf.PI * 88f * t) * 0.35f + lp * 0.7f;
                buf[i] = SoftClip(hum * 1.15f);
            }
            return FinalizeClip(buf, 0.78f);
        }

        // 38. tunnel_airlock.wav — Underground Pilot maintenance hatch pneumatic hiss + lock
        private static float[] GenerateTunnelAirlock()
        {
            int count = (int)(SampleRate * 0.65f);
            float[] buf = new float[count];
            var rng = new System.Random(3801);
            float lp = 0f;
            for (int i = 0; i < count; i++)
            {
                float t = i / (float)SampleRate;
                float w = (float)(rng.NextDouble() * 2.0 - 1.0);
                lp = lp * 0.75f + w * 0.25f;
                float clunk = Mathf.Sin(2f * Mathf.PI * 110f * t) * Mathf.Exp(-t * 24f) * 0.9f;
                float hiss = (w - lp * 0.5f) * Mathf.Clamp01(t * 20f) * Mathf.Exp(-t * 4.5f) * 0.75f;
                buf[i] = SoftClip((clunk + hiss) * 1.3f);
            }
            return FinalizeClip(buf, 0.91f);
        }

        private static float SoftClip(float x) => (float)Math.Tanh(x);

        private static float[] FinalizeClip(float[] samples, float targetPeak)
        {
            float maxAbs = 0f;
            for (int i = 0; i < samples.Length; i++)
            {
                float a = Mathf.Abs(samples[i]);
                if (a > maxAbs) maxAbs = a;
            }

            float gain = maxAbs > 1e-6f ? (targetPeak / maxAbs) : 1f;
            int fadeSamples = Mathf.Min(samples.Length / 2, Mathf.Max(1, (int)(SampleRate * FadeSeconds)));

            for (int i = 0; i < samples.Length; i++)
            {
                float env = 1f;
                if (i < fadeSamples)
                {
                    env = i / (float)fadeSamples;
                }
                else if (i >= samples.Length - fadeSamples)
                {
                    env = (samples.Length - 1 - i) / (float)fadeSamples;
                }

                samples[i] = Mathf.Clamp(samples[i] * gain * env, -1f, 1f);
            }

            return samples;
        }

        private static void WriteWav(string fileName, float[] samples)
        {
            string fullPath = Path.Combine(Application.dataPath, "Audio", fileName);
            Directory.CreateDirectory(Path.GetDirectoryName(fullPath));

            int dataBytes = samples.Length * 2; // 16-bit mono = 2 bytes/sample
            using (var fs = new FileStream(fullPath, FileMode.Create, FileAccess.Write))
            using (var bw = new BinaryWriter(fs))
            {
                // RIFF header
                bw.Write(new[] { 'R', 'I', 'F', 'F' });
                bw.Write(36 + dataBytes);
                bw.Write(new[] { 'W', 'A', 'V', 'E' });

                // fmt subchunk
                bw.Write(new[] { 'f', 'm', 't', ' ' });
                bw.Write(16);                // Subchunk1Size (PCM)
                bw.Write((short)1);          // AudioFormat (1 = PCM)
                bw.Write((short)1);          // NumChannels (1 = Mono)
                bw.Write(SampleRate);        // SampleRate
                bw.Write(SampleRate * 2);    // ByteRate (SampleRate * NumChannels * BitsPerSample/8)
                bw.Write((short)2);          // BlockAlign
                bw.Write((short)16);         // BitsPerSample

                // data subchunk
                bw.Write(new[] { 'd', 'a', 't', 'a' });
                bw.Write(dataBytes);

                for (int i = 0; i < samples.Length; i++)
                {
                    short pcm = (short)Mathf.RoundToInt(Mathf.Clamp(samples[i], -1f, 1f) * 32767f);
                    bw.Write(pcm);
                }
            }

            Debug.Log($"[IronfallAudioGenerator] Wrote Assets/Audio/{fileName} ({samples.Length} samples, {samples.Length / (float)SampleRate:F2}s)");
        }
    }
}
