#!/usr/bin/env python3
"""ふつうに流して作ったPDF（社会・理科の問題）を作り、表紙のページ数をうめて、下にページ番号を入れる。"""
import sys,subprocess,fitz,os
for n in sys.argv[1:]:
    h=n+'.html'; s=open(h).read(); t='../../../tools/to_pdf.sh'
    subprocess.run([t,h],check=True,stdout=subprocess.DEVNULL); k=len(fitz.open(n+'.pdf'))-1
    open(h,'w').write(s.replace('@@',str(k))); subprocess.run([t,h],check=True,stdout=subprocess.DEVNULL)
    d=fitz.open(n+'.pdf')
    for i,p in enumerate(d):
        if i: 
            m=f'- {i} -'; w=fitz.get_text_length(m,'times-roman',11); p.insert_text(((p.rect.width-w)/2,p.rect.height-28),m,fontname='times-roman',fontsize=11)
    d.save(n+'_.pdf',garbage=3,deflate=True); os.replace(n+'_.pdf',n+'.pdf'); print(n,k,'ページ')
