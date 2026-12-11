"""Package reviewable source and public evidence, explicitly excluding signing keys."""
from pathlib import Path
import os,zipfile,hashlib
root=Path(__file__).resolve().parents[1]
output=root.parent/'sunsetgate-source.zip'
excluded={'.git','.local','.venv','node_modules','dist','__pycache__','.pytest_cache','test-results'}
with zipfile.ZipFile(output,'w',zipfile.ZIP_DEFLATED,compresslevel=9) as archive:
    for directory,dirs,files in os.walk(root):
        dirs[:]=[d for d in dirs if d not in excluded]
        for name in sorted(files):
            p=Path(directory)/name
            if p.is_symlink() or name.endswith('.key') or (name.startswith('.env') and name!='.env.example'):continue
            archive.write(p,Path('sunsetgate')/p.relative_to(root))
with zipfile.ZipFile(output) as archive:
    assert archive.testzip() is None
    names=archive.namelist()
    assert not any('/.local/' in n or n.endswith('.key') or n.endswith('.env.local') for n in names)
    assert any(n.endswith('/VERIFICATION.md') for n in names)
sha=hashlib.sha256(output.read_bytes()).hexdigest()
output.with_suffix('.zip.sha256').write_text(sha+'  '+output.name+'\n')
print(f'{output}: {len(names)} files, {output.stat().st_size} bytes, SHA-256 {sha}')
