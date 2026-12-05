const NU_EMAIL_PATTERN = /^[^\s@]+@nu\.edu\.ph$/i;

function isNuEmail(email) {
  return (
    typeof email === "string" &&
    NU_EMAIL_PATTERN.test(email.trim())
  );
}

module.exports = { isNuEmail };
