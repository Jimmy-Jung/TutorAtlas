// JunyoungJung · 2026-12-15
import {after} from 'node:test'
import {mkdtempSync,rmSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {tmpdir} from 'node:os'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'

let output=process.env.BOOK_SITE
if(!output){
 output=mkdtempSync(resolve(tmpdir(),'atlas-'))
 after(()=>rmSync(output,{recursive:true,force:true}))
 execFileSync('python3',['build_book.py','--output',output],{cwd:new URL('../',import.meta.url)})
}
export const site=pathToFileURL(resolve(output)+'/')
