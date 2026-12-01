const { readdirSync, readFileSync, writeFileSync } = require('node:fs');
const path = require('node:path');
const { crc32, deflateRawSync } = require('node:zlib');

function zipDirectory(source, output) {
  const files = [];
  function collect(directory) {
    for (const entry of readdirSync(directory, { withFileTypes: true }).sort((a, b) =>
      a.name.localeCompare(b.name),
    )) {
      const target = path.join(directory, entry.name);
      if (entry.isDirectory()) collect(target);
      else if (entry.isFile()) files.push(target);
      else throw new Error(`Cannot archive special file ${target}`);
    }
  }
  collect(source);
  if (!files.length || files.length > 65535) throw new Error('Invalid ZIP entry count');
  const entries = [];
  const central = [];
  let offset = 0;
  let centralSize = 0;
  for (const file of files) {
    const name = Buffer.from(path.relative(source, file).split(path.sep).join('/'));
    const contents = readFileSync(file);
    const compressed = deflateRawSync(contents);
    const method = compressed.length < contents.length ? 8 : 0;
    const stored = method ? compressed : contents;
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50);
    local.writeUInt16LE(20, 4);
    local.writeUInt16LE(0x800, 6);
    local.writeUInt16LE(method, 8);
    local.writeUInt16LE(0x21, 12);
    local.writeUInt32LE(crc32(contents), 14);
    local.writeUInt32LE(stored.length, 18);
    local.writeUInt32LE(contents.length, 22);
    local.writeUInt16LE(name.length, 26);
    const entry = Buffer.alloc(46);
    entry.writeUInt32LE(0x02014b50);
    entry.writeUInt16LE(20, 4);
    local.copy(entry, 6, 4, 30);
    entry.writeUInt32LE(offset, 42);
    entries.push(local, name, stored);
    central.push(entry, name);
    offset += local.length + name.length + stored.length;
    centralSize += entry.length + name.length;
  }
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50);
  end.writeUInt16LE(files.length, 8);
  end.writeUInt16LE(files.length, 10);
  end.writeUInt32LE(centralSize, 12);
  end.writeUInt32LE(offset, 16);
  writeFileSync(output, Buffer.concat([...entries, ...central, end]));
}
module.exports = { zipDirectory };
