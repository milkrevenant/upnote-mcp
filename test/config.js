'use strict';

const assert = require('assert').strict;
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');

// Start a fresh process so the config library never sees the user's profile.
if (!process.argv[2]) {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'upnote-config-'));
  try {
    execFileSync(process.execPath, [__filename, home], {
      env: { ...process.env, HOME: home, USERPROFILE: home },
      stdio: 'inherit'
    });
  } finally {
    if (fs.rmSync) fs.rmSync(home, { recursive: true, force: true });
    else fs.rmdirSync(home, { recursive: true });
  }
} else {
  const home = process.argv[2];
  assert.equal(os.homedir(), home);
  process.umask(0);
  const { getConfigPath, loadConfig, saveConfig } = require('../lib/config');
  const location = getConfigPath();
  assert.equal(path.dirname(location), path.join(home, '.mcp-upnote'));
  const checkMode = () => {
    if (process.platform !== 'win32') {
      assert.equal(fs.statSync(location).mode & 0o777, 0o600);
    }
  };
  const config = loadConfig();
  checkMode();
  config.projects = [{ name: '한글 📝' }];
  saveConfig(config);
  assert.deepEqual(loadConfig().projects, config.projects);
  checkMode();
}
