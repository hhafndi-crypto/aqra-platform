"""يصنع ملف صوت متقطع يحل محل الميكروفون في اختبارات المتصفح: python3 tone.py out.wav"""
import math
import struct
import sys
import wave

with wave.open(sys.argv[1], 'wb') as w:
    w.setparams((1, 2, 48000, 0, 'NONE', ''))
    w.writeframes(b''.join(
        struct.pack('<h', int(12000 * math.sin(i * 2 * math.pi * 220 / 48000) * (1 if (i // 14000) % 2 else .03)))
        for i in range(48000 * 8)))
