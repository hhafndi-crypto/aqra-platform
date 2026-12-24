"""أصوات مصنوعة لاختبار الميكروفون: python3 tests/cloud/sounds.py  (تُكتب في /tmp)"""
import math, struct, wave
R = 48000
def out(name, sec, f, rate=R):
    with wave.open('/tmp/' + name + '.wav', 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(rate)
        w.writeframes(b''.join(struct.pack('<h', int(32000 * max(-1, min(1, f(i / rate))))) for i in range(int(sec * rate))))
tone = lambda t: (.5 * math.sin(6.283 * 180 * t) + .2 * math.sin(6.283 * 720 * t)) * (1 if t % .8 < .5 else 0)
out('voice', 30, tone)
out('sil', 20, lambda t: 0)
# كلام متواصل من أكثر من شخص. الضجيج الثابت (كالمروحة) يخفته المتصفح وحده
def talk(t):
    s = 0
    for k, f0 in enumerate((130, 175, 220)):
        ph = 6.283 * f0 * t + 2 * math.sin(7 * t + k) + 5 * math.sin(2.3 * t + 2 * k)
        s += (.75 + .25 * math.sin((23 + 4 * k) * t + k)) * sum(math.sin(h * ph) / h for h in range(1, 7))
    return s / 4.5
out('noise', 20, talk)
out('long', 12, tone)
out('old', 1, tone)
