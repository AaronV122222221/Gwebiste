// Keep the previous entry point. Install Python and reportlab before regenerating.
require('node:child_process').execFileSync(process.platform==='win32'?'python.exe':'python3',
 [require('node:path').join(__dirname,'generate-material.py')],{stdio:'inherit'});
