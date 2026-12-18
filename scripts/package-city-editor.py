"""Bundle the dependency-free local editor extension without accessing a marketplace."""
import json
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED

root = Path(__file__).resolve().parents[1]
src = root / 'editors/vscode'
config = json.loads((src / 'package.json').read_text())
out = root / 'dist/city-inbox.vsix'
out.parent.mkdir(exist_ok=True)
with ZipFile(out, 'w', compression=ZIP_DEFLATED) as archive:
    for name in ['package.json', 'extension.cjs']:
        archive.write(src / name, 'extension/' + name)
    archive.writestr('[Content_Types].xml', '''<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
      <Default Extension="json" ContentType="application/json"/>
      <Default Extension="cjs" ContentType="application/javascript"/>
      <Default Extension="vsixmanifest" ContentType="text/xml"/>
    </Types>''')
    archive.writestr('extension.vsixmanifest', f'''<PackageManifest Version="2.0.0" xmlns="http://schemas.microsoft.com/developer/vsx-schema/2011">
      <Metadata>
        <Identity Language="en-US" Id="{config['name']}" Version="{config['version']}" Publisher="{config['publisher']}"/>
        <DisplayName>{config['displayName']}</DisplayName>
        <Description xml:space="preserve">{config['description']}</Description>
        <Properties>
          <Property Id="Microsoft.VisualStudio.Code.Engine" Value="{config['engines']['vscode']}"/>
          <Property Id="Microsoft.VisualStudio.Code.ExtensionKind" Value="ui"/>
        </Properties>
      </Metadata>
      <Installation><InstallationTarget Id="Microsoft.VisualStudio.Code"/></Installation>
      <Dependencies/>
      <Assets><Asset Type="Microsoft.VisualStudio.Code.Manifest" Path="extension/package.json" Addressable="true"/></Assets>
    </PackageManifest>''')
print(out)
