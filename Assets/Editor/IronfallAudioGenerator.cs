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

            AssetDatabase.Refresh();
            Debug.Log("[IronfallAudioGenerator] Generated 8 procedural 16-bit PCM mono WAV clips in Assets/Audio/.");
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
