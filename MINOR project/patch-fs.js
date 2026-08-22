const fs = require("fs");

function fixError(err, path) {
  if (err && (err.code === "EISDIR" || err.errno === -4068)) {
    const error = new Error(`EINVAL: invalid argument, readlink '${path}'`);
    error.code = "EINVAL";
    error.errno = -4071;
    error.syscall = "readlink";
    error.path = String(path);
    return error;
  }
  return err;
}

try {
  const origReadlinkSync = fs.readlinkSync;
  fs.readlinkSync = function (path, options) {
    try {
      return origReadlinkSync.call(fs, path, options);
    } catch (err) {
      throw fixError(err, path);
    }
  };

  const origReadlink = fs.readlink;
  fs.readlink = function (path, options, callback) {
    const cb = typeof options === "function" ? options : callback;
    const opts = typeof options === "function" ? null : options;
    try {
      return origReadlink.call(fs, path, opts, (err, linkString) => {
        if (err) {
          const fixed = fixError(err, path);
          return cb ? cb(fixed) : undefined;
        }
        return cb ? cb(null, linkString) : undefined;
      });
    } catch (e) {
      if (cb) cb(fixError(e, path));
    }
  };

  if (fs.promises && fs.promises.readlink) {
    const origPromisesReadlink = fs.promises.readlink;
    fs.promises.readlink = async function (path, options) {
      try {
        return await origPromisesReadlink.call(fs.promises, path, options);
      } catch (err) {
        throw fixError(err, path);
      }
    };
  }
} catch (e) {}
