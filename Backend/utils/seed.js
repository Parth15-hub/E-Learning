const dotenv = require("dotenv");
const connectDB = require("../config/db");
const Course = require("../models/Course");
const User = require("../models/User");

dotenv.config();

const slugify = (text) => {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
};

const courses = [
  {
    title: "React.js Complete Beginner Course",
    slug: "react-js-complete-beginner-course",
    shortDescription: "Learn components, props, state, hooks, and routing.",
    description:
      "A beginner-friendly React course covering reusable components, state management, React Router, and API integration.",
    instructor: "Anita Sharma",
    category: "Web Development",
    level: "Beginner",
    duration: 8,
    tags: ["React", "JavaScript", "Frontend"],
    rating: 4.7,
    ratingCount: 128,
    lessons: [
      {
        title: "Welcome to React",
        description: "Overview and setup",
        content: "React helps you build reusable UI components.",
        duration: 12,
        type: "reading",
        order: 1,
        isPreview: true
      },
      {
        title: "Components and Props",
        description: "Build reusable UI blocks",
        content: "Components accept props and return JSX.",
        duration: 25,
        type: "reading",
        order: 2
      },
      {
        title: "State and Hooks",
        description: "Use useState and useEffect",
        content:
          "Hooks help function components manage state and side effects.",
        duration: 30,
        type: "reading",
        order: 3
      }
    ]
  },
  {
    title: "Node.js and Express REST API",
    slug: "node-js-and-express-rest-api",
    shortDescription: "Build secure backend APIs using Express and MongoDB.",
    description:
      "Learn how to create REST APIs, connect MongoDB, implement JWT authentication, and structure backend projects professionally.",
    instructor: "Rahul Mehta",
    category: "Web Development",
    level: "Intermediate",
    duration: 10,
    tags: ["Node.js", "Express", "MongoDB", "API"],
    rating: 4.8,
    ratingCount: 94,
    lessons: [
      {
        title: "Backend Setup",
        description: "Create Express server",
        content: "Express is a minimal Node.js web framework.",
        duration: 15,
        type: "reading",
        order: 1,
        isPreview: true
      },
      {
        title: "MongoDB Models",
        description: "Create schemas with Mongoose",
        content: "Mongoose gives structure and validation to MongoDB data.",
        duration: 28,
        type: "reading",
        order: 2
      },
      {
        title: "JWT Authentication",
        description: "Protect APIs with tokens",
        content:
          "JWT allows stateless authentication between client and server.",
        duration: 30,
        type: "reading",
        order: 3
      }
    ]
  },
  {
    title: "AI and Machine Learning Foundations",
    slug: "ai-and-machine-learning-foundations",
    shortDescription: "Understand ML concepts, datasets, and model evaluation.",
    description:
      "A practical introduction to AI/ML concepts, supervised learning, model scoring, and real-world use cases.",
    instructor: "Dr. Kavita Rao",
    category: "AI/ML",
    level: "Beginner",
    duration: 7,
    tags: ["AI", "Machine Learning", "Data"],
    rating: 4.6,
    ratingCount: 76,
    lessons: [
      {
        title: "What is AI?",
        description: "Core AI concepts",
        content:
          "AI is the field of building systems that perform tasks needing intelligence.",
        duration: 14,
        type: "reading",
        order: 1,
        isPreview: true
      },
      {
        title: "Supervised Learning",
        description: "Inputs, labels, and predictions",
        content: "Supervised learning trains models on labeled examples.",
        duration: 24,
        type: "reading",
        order: 2
      },
      {
        title: "Model Evaluation",
        description: "Accuracy and metrics",
        content: "Evaluation metrics help judge model performance.",
        duration: 22,
        type: "reading",
        order: 3
      }
    ]
  }
];

const createOrUpdateUser = async ({ name, email, password, role }) => {
  let user = await User.findOne({ email }).select("+password");

  if (user) {
    user.name = name;
    user.password = password;
    user.role = role;
    user.isActive = true;

    if (role === "admin" || role === "instructor") {
      user.onboardingCompleted = true;
    }

    if (role === "student") {
      user.onboardingCompleted = false;
    }

    await user.save();

    console.log(`✅ Updated ${role}: ${email}`);
    return user;
  }

  user = await User.create({
    name,
    email,
    password,
    role,
    isActive: true,
    onboardingCompleted: role === "admin" || role === "instructor"
  });

  console.log(`✅ Created ${role}: ${email}`);
  return user;
};

const seed = async () => {
  try {
    await connectDB();

    await Course.deleteMany();

    const coursesWithSlugs = courses.map((course) => ({
      ...course,
      slug: course.slug || slugify(course.title)
    }));

    await Course.insertMany(coursesWithSlugs);

    console.log("✅ Courses inserted successfully");

    await createOrUpdateUser({
      name: "Student User",
      email: "student@elearning.com",
      password: "student123",
      role: "student"
    });

    await createOrUpdateUser({
      name: "Instructor User",
      email: "instructor@elearning.com",
      password: "instructor123",
      role: "instructor"
    });

    await createOrUpdateUser({
      name: "Admin User",
      email: "admin@elearning.com",
      password: "admin123456",
      role: "admin"
    });

    console.log("✅ Seed data inserted successfully");
    console.log("");
    console.log("Demo Accounts:");
    console.log("Student: student@elearning.com / student123");
    console.log("Instructor: instructor@elearning.com / instructor123");
    console.log("Admin: admin@elearning.com / admin123456");

    process.exit(0);
  } catch (err) {
    console.error("❌ Seed failed:", err.message);
    process.exit(1);
  }
};

seed();