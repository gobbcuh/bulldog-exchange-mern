const assert = require("node:assert/strict");
const { randomBytes } = require("node:crypto");
const jwt = require("jsonwebtoken");
const test = require("node:test");

const User = require("../src/models/User");
const { login, register } = require("../src/controllers/authController");
const { protect } = require("../src/middleware/authMiddleware");
const { isNuEmail } = require("../src/utils/email");

function createResponse() {
  return {
    statusCode: null,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
  };
}

test("accepts only addresses on the exact NU email domain", () => {
  assert.equal(isNuEmail("student@nu.edu.ph"), true);
  assert.equal(isNuEmail("student@NU.EDU.PH"), true);
  assert.equal(isNuEmail("student@gmail.com"), false);
  assert.equal(isNuEmail("student@dept.nu.edu.ph"), false);
  assert.equal(isNuEmail("student@nu.edu.ph.example"), false);
});

test("User model normalizes NU email and rejects other domains", async () => {
  const validUser = new User({
    name: "Student",
    email: "student@NU.EDU.PH",
    passwordHash: "hash",
    campus: "Manila",
  });

  assert.equal(validUser.email, "student@nu.edu.ph");
  await validUser.validate();

  const invalidUser = new User({
    name: "Student",
    email: "student@gmail.com",
    passwordHash: "hash",
    campus: "Manila",
  });

  await assert.rejects(
    invalidUser.validate(),
    (error) => {
      assert.equal(
        error.errors.email.message,
        "Email must end with @nu.edu.ph."
      );
      return true;
    }
  );
});

test("registration rejects non-NU email addresses", async () => {
  const response = createResponse();

  await register(
    {
      body: {
        name: "Student",
        email: "student@gmail.com",
        password: "a-secure-password",
        campus: "Manila",
      },
    },
    response
  );

  assert.equal(response.statusCode, 400);
  assert.match(response.body.message, /@nu\.edu\.ph/);
});

test("login rejects non-NU addresses without checking credentials", async () => {
  const response = createResponse();

  await login(
    {
      body: {
        email: "student@gmail.com",
        password: "a-secure-password",
      },
    },
    response
  );

  assert.equal(response.statusCode, 401);
  assert.equal(response.body.message, "Invalid email or password");
});

test("protected routes reject existing non-NU accounts", async () => {
  const previousSecret = process.env.JWT_SECRET;
  const findById = User.findById;
  process.env.JWT_SECRET = randomBytes(32).toString("hex");
  User.findById = async () => ({ email: "student@gmail.com" });

  try {
    const token = jwt.sign(
      { userId: "legacy-user" },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );
    const response = createResponse();
    let nextCalled = false;

    await protect(
      { headers: { authorization: `Bearer ${token}` } },
      response,
      () => {
        nextCalled = true;
      }
    );

    assert.equal(response.statusCode, 401);
    assert.equal(nextCalled, false);
  } finally {
    User.findById = findById;

    if (previousSecret === undefined) {
      delete process.env.JWT_SECRET;
    } else {
      process.env.JWT_SECRET = previousSecret;
    }
  }
});
