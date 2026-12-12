"""Regenerate Altklausuro's own sample and permission form. Requires reportlab."""
from pathlib import Path
from reportlab.pdfgen.canvas import Canvas
from reportlab.lib.colors import HexColor
from reportlab.lib.utils import simpleSplit
from html import escape
import json

root = Path(__file__).resolve().parents[1]
folder = root / 'public'
green, ink, grey = '#116946', '#142d24', '#425951'
record = dict(id='f0a12026-0000-4000-8000-000000000001', title='Kurzprosa analysieren',
    subject='Deutsch', grade=10, semester=1, topic='Erzählperspektive, Sprache und offenes Ende',
    has_solution=True, format='PDF', material_type='Schulaufgabe', owner_id=None, status='approved',
    is_sample=True, sample_url='https://altklausuro.de/muster/01.pdf',
    rights_note='Eigene Übungsaufgabe von Altklausuro. Keine Originalprüfung.',
    content='Kurzprosa analysieren. Deutsch, 10. Klasse. Aufgaben und Lösung im PDF.', file_path=None)

def new(path, title):
    global c
    c = Canvas(str(folder / path), pagesize=(595,842), invariant=1)
    c.setTitle(title)
    c.setAuthor('Altklausuro')

svg=[]
preview=False
def text(y,s,size=11,bold=False,color=ink,x=46,width=503,step=16):
    font='Helvetica-Bold' if bold else 'Helvetica'
    c.setFont(font,size)
    c.setFillColor(HexColor(color))
    for line in simpleSplit(s,font,size,width):
        c.drawString(x,842-y,line)
        if preview:
            svg.append(f'<text x="{x}" y="{y}" font-size="{size}" fill="{color}" font-weight="{700 if bold else 400}">{escape(line)}</text>')
        y+=step
    return y
def rule(y):
    c.setStrokeColor(HexColor('#9cb8ab'))
    c.line(46,842-y,549,842-y)
    if preview: svg.append(f'<path d="M46 {y}H549" stroke="#9cb8ab"/>')
def header(label,title,sub,foot):
    text(50,'Altklausuro',16,True,green)
    text(49,label,10,True,grey,345,210)
    rule(66)
    text(110,title,25,True)
    text(135,sub,11,False,grey)
    rule(786)
    text(808,foot,9,False,grey)
def link(y,path,label):
    text(y,label,10,True,green)
    c.linkURL('https://altklausuro.de/'+path,(46,842-y-3,480,842-y+10),relative=0)
story=[
'Als der Bus um die Ecke bog, legte Nika die Hand auf die freie Hälfte der Bank. Der Lack war noch warm. Früher hatte ihr Bruder dort jeden Morgen seinen Rucksack abgestellt, obwohl sie ihm bestimmt hundertmal gesagt hatte, dass eine Bank zum Sitzen da war.',
'In der Scheibe des Wartehäuschens sah sie einen Jungen mit roter Mütze. Sie rückte zur Seite. Erst als er an ihr vorbeiging, bemerkte sie, dass er viel zu klein war.',
'Der Fahrer öffnete die Türen. »Steigst du ein?«',
'Nika zog das Handy aus der Tasche. Unter der Nachricht von gestern stand noch immer das kleine Wort »Gelesen«. Sie tippte: Der Bus ist da. Dann löschte sie den Satz, Wort für Wort, von hinten.',
'»Fährst du heute noch mal hier vorbei?«, fragte sie.',
'Der Fahrer nickte. Als der Bus abgefahren war, nahm sie die Hand von der Bank.']
tasks=[
('1   Situation erfassen     / 4 BE','Fasse in zwei bis drei Sätzen zusammen, was an der Haltestelle geschieht. Unterscheide dabei zwischen dem, was sicher ist, und dem, was du vermutest.'),
('2   Erzählweise und Sprache untersuchen     / 8 BE','Erkläre die Wirkung der Erzählperspektive. Untersuche außerdem zwei sprachliche oder erzählerische Details, die Nikas Gefühle indirekt zeigen. Belege deine Aussagen am Text.'),
('3   Das Ende deuten     / 6 BE','Deute die letzte Handbewegung auf zwei unterschiedliche Arten. Begründe beide Lesarten mit je einem Textdetail und entscheide, welche dich stärker überzeugt.')]
new('muster/01.pdf','Kurzprosa analysieren | Deutsch 10')
preview=True
header('DEUTSCH    /    10. KLASSE','Kurzprosa analysieren','Übung mit Lösung   ·   1. Halbjahr   ·   30 Minuten   ·   18 BE','altklausuro.de    /    Eigener Übungstext, keine Originalprüfung                                        Aufgaben     1 / 2')
text(181,'Die freie Hälfte',17,True,green)
y=208
for para in story: y=text(y,para,11.5,step=16)+7
y+=13
rule(y)
for label,question in tasks:
    y=text(y+28,label,12,True,green)
    y=text(y+4,question,11,step=16)
assert y<782,y
c.showPage()
preview=False
(folder/'muster/01.svg').write_text('<svg xmlns="http://www.w3.org/2000/svg" width="595" height="842" viewBox="0 0 595 842"><rect width="595" height="842" fill="white"/><g font-family="Arial,sans-serif">'+''.join(svg)+'</g></svg>',encoding='utf8')
header('DEUTSCH    /    10. KLASSE','Eine mögliche Lösung','Auch andere Lesarten sind möglich, wenn du sie am Text begründest.','altklausuro.de    /    Deutsch 10                                                                                                        Lösung     2 / 2')
y=185
for label,paragraphs in zip([t[0] for t in tasks],[
['Nika wartet an einer Bushaltestelle, an der sie früher morgens mit ihrem Bruder war. Sie tippt eine Nachricht, löscht sie und lässt den Bus fahren. Offen bleibt, ob sie auf ihren Bruder wartet und warum er nicht da ist.','Je 1 BE für Ausgangslage, Nachricht, Entscheidung und Abgrenzung der Vermutung.'],
['Der Erzähler spricht von Nika in der dritten Person und bleibt nah an ihrer Wahrnehmung. So sehen wir den Jungen zuerst nur als Spiegelbild. Erst mit Nika merken wir, dass er »viel zu klein« ist. Für einen Moment teilen wir ihre mögliche Hoffnung, den Bruder zu sehen.',
'Die freie Bankhälfte erinnert an den Rucksack, der Nika früher gestört hat. Gerade das damals lästige Detail fehlt nun. So wird ihre Sehnsucht spürbar, ohne dass sie diese ausspricht.',
'Der Zusatz »Wort für Wort, von hinten« verlangsamt das Löschen. Die kleine Handlung dauert beim Lesen auffallend lange. Dadurch wird Nikas Zögern nachvollziehbar.',
'2 BE für die Perspektive und ihre Wirkung. Je 3 BE für ein Detail mit Beleg und Deutung.'],
['Nika könnte loslassen. Zu Beginn hält sie die Hand auf dem Platz des Bruders. Am Schluss gibt sie ihn frei. Die Bewegung kann zeigen, dass sie seine Abwesenheit allmählich akzeptiert.',
'Genauso könnte sie weiter warten. Ihre Frage nach der nächsten Fahrt zeigt, dass sie Zeit gewinnen will. Vielleicht nimmt sie die Hand nur weg, damit sich jemand setzen kann.',
'Die zweite Lesart überzeugt mich mehr. Nika lässt bewusst eine Fahrt verstreichen und erkundigt sich schon nach der nächsten. Das spricht dafür, dass sie noch mit jemandem rechnet.',
'Je 2 BE für eine Deutung mit Beleg und 2 BE für das begründete eigene Urteil.']]):
    y=text(y,label,13,True,green)+8
    for i,para in enumerate(paragraphs):
        note=i==len(paragraphs)-1
        y=text(y,para,10 if note else 11,False,green if note else ink,step=15)+7
    y+=18
assert y<805,y
c.save()
for name,entry in [('sample-records',record),('sample-data',dict(subject='Deutsch',grade=10,topic=record['topic'],paragraphs=story))]:
    (root/'scripts'/(name+'.json')).write_text(json.dumps([entry],ensure_ascii=False,indent=2)+'\n',encoding='utf8')

new('freigabeformular.pdf','Freigabe für Altklausuro')
header('FREIGABE    /    ALTKLAUSURO.DE','Freigabe für ein Aufgabenblatt','Bitte erst die bereinigte Endfassung prüfen und dann dieses Blatt getrennt unterschreiben.','Altklausuro    /    Stand 12. Dezember 2026    /    Kontakt: aaronlieven.siebold@gmail.com                               1 / 1')
text(175,'Welches Blatt ist gemeint?',13,True,green)
text(197,'Fach, Jahrgang, Datum, Variante und Seitenzahl. Bitte keine Schülernamen angeben.',10,False,grey)
rule(242)
text(276,'Was erlaube ich?',13,True,green)
y=299
for paragraph in [
'Ich darf die beschriebene Endfassung für diese Nutzung freigeben. Alle nötigen Rechte an Aufgaben, Texten, Abbildungen und Lösungen sind geklärt. Dies gilt auch für fremde Bestandteile und die Veröffentlichung ohne persönliche Namensnennung. Erforderliche Quellenhinweise bleiben erhalten.',
'Die einreichende Person darf das Blatt und diesen Beleg kopieren und getrennt bei Altklausuro hochladen. Ich räume Aaron Siebold als Betreiber von altklausuro.de das einfache, unentgeltliche, zeitlich unbefristete Recht ein, das Blatt zu speichern, zu vervielfältigen und registrierten Nutzern weltweit auf altklausuro.de zur persönlichen Prüfungsvorbereitung online zugänglich zu machen.',
'Die Nutzer dürfen das Blatt dafür ansehen, herunterladen und ausdrucken. Titel, Fach und Thema sind öffentlich sichtbar. Der unterschriebene Beleg wird nicht veröffentlicht. Die Freigabe umfasst kein KI-Training und keine Nutzung auf anderen Plattformen.']:
    y=text(y,paragraph,11,step=15)+10
assert y<535,y
rule(566)
text(583,'Vollständiger Name der berechtigten Person in Druckschrift',10,False,grey)
rule(639)
text(656,'Datum und Unterschrift',10,False,grey)
text(692,'Hinweis zum Datenschutz',11,True,green)
text(711,'Aaron Siebold erhält den Beleg über die einreichende Person. Name, Blattkennung, Datum und Unterschrift dienen der Prüfung und dem Nachweis der Nutzungsrechte (Art. 6 Abs. 1 lit. f DSGVO). Nur zur Prüfung berechtigte Personen haben Zugriff. Informationen zu Speicherdauer, Empfängern, Auskunft und Widerspruch:',10,step=13)
link(766,'datenschutz#freigabe','altklausuro.de/datenschutz#freigabe')
c.save()
