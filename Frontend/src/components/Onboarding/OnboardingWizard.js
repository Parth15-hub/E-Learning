import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { onboardingAPI } from "../../utils/api";
import "./OnboardingWizard.css";

const OnboardingWizard = () => {
  const { user, updateUser } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [selectedInterests, setSelectedInterests] = useState([]);
  const [selectedGoal, setSelectedGoal] = useState("");
  const [loading, setLoading] = useState(false);
  const [statusLoading, setStatusLoading] = useState(true);
  const [error, setError] = useState("");

  const interests = [
    "Web Development",
    "Data Science",
    "AI/ML",
    "UI/UX Design",
    "Mobile Development",
    "Cybersecurity",
    "DevOps",
    "Business"
  ];

  const goals = [
    "Get a job",
    "Build projects",
    "Improve skills",
    "Prepare for interviews",
    "Learn for college",
    "Start freelancing"
  ];

  useEffect(() => {
    const loadOnboardingStatus = async () => {
      try {
        const res = await onboardingAPI.getStatus();

        const onboarding = res.data?.onboarding || res.data;

        if (onboarding?.completed || user?.onboardingCompleted) {
          navigate("/dashboard");
          return;
        }

        if (onboarding?.currentStep) {
          setStep(onboarding.currentStep);
        }

        if (Array.isArray(onboarding?.interests)) {
          setSelectedInterests(onboarding.interests);
        }

        if (onboarding?.goal) {
          setSelectedGoal(onboarding.goal);
        }
      } catch (err) {
        // If status is not found, allow user to start onboarding
        console.log("Onboarding status not found or not started yet");
      } finally {
        setStatusLoading(false);
      }
    };

    loadOnboardingStatus();
  }, [navigate, user?.onboardingCompleted]);

  const toggleInterest = (interest) => {
    setError("");

    if (selectedInterests.includes(interest)) {
      setSelectedInterests(
        selectedInterests.filter((item) => item !== interest)
      );
    } else {
      setSelectedInterests([...selectedInterests, interest]);
    }
  };

  const goToStepTwo = async () => {
    setError("");

    try {
      setLoading(true);

      await onboardingAPI.updateStep({
        step: 2
      });

      setStep(2);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to continue onboarding. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const goToStepThree = async () => {
    setError("");

    if (selectedInterests.length === 0) {
      setError("Please select at least one interest.");
      return;
    }

    try {
      setLoading(true);

      await onboardingAPI.updateStep({
        step: 3,
        interests: selectedInterests
      });

      setStep(3);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to save your interests. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleComplete = async () => {
    setError("");

    if (selectedInterests.length === 0) {
      setError("Please select at least one interest.");
      return;
    }

    if (!selectedGoal) {
      setError("Please select your learning goal.");
      return;
    }

    try {
      setLoading(true);

      await onboardingAPI.updateStep({
        step: 3,
        interests: selectedInterests,
        goal: selectedGoal
      });

      await onboardingAPI.complete();

      updateUser({
        onboardingCompleted: true
      });

      navigate("/dashboard");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to complete onboarding. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSkip = async () => {
    try {
      setLoading(true);

      await onboardingAPI.complete();

      updateUser({
        onboardingCompleted: true
      });

      navigate("/dashboard");
    } catch (err) {
      navigate("/dashboard");
    } finally {
      setLoading(false);
    }
  };

  if (statusLoading) {
    return (
      <main className="onboarding-page">
        <div className="onboarding-card">
          <div className="onboarding-content">
            <div className="onboarding-icon">⏳</div>
            <h1>Preparing your onboarding...</h1>
            <p className="onboarding-subtitle">
              Please wait while we personalize your learning journey.
            </p>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="onboarding-page">
      <div className="onboarding-card">
        <div className="onboarding-progress">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className={`progress-step ${step >= item ? "active" : ""}`}
            >
              {item}
            </div>
          ))}
        </div>

        {step === 1 && (
          <div className="onboarding-content">
            <div className="onboarding-icon">👋</div>

            <h1>Welcome to EduCraft, {user?.name || "Learner"}!</h1>

            <p className="onboarding-subtitle">
              Let’s personalize your learning experience. This takes just 2
              minutes and helps us recommend the perfect courses for you.
            </p>

            <div className="benefits-list">
              <div className="benefit-item">
                <span>🎯</span>
                <p>Personalized course recommendations</p>
              </div>

              <div className="benefit-item">
                <span>📚</span>
                <p>Curated learning path based on your interests</p>
              </div>

              <div className="benefit-item">
                <span>🏆</span>
                <p>Track progress and complete your learning goals</p>
              </div>
            </div>

            {error && <div className="onboarding-error">⚠️ {error}</div>}

            <button
              type="button"
              className="onboarding-btn primary"
              onClick={goToStepTwo}
              disabled={loading}
            >
              {loading ? "Please wait..." : "Let’s Personalize My Journey →"}
            </button>

            <button
              type="button"
              className="skip-btn"
              onClick={handleSkip}
              disabled={loading}
            >
              Skip for now
            </button>
          </div>
        )}

        {step === 2 && (
          <div className="onboarding-content">
            <h1>What are you interested in?</h1>

            <p className="onboarding-subtitle">
              Select one or more areas you want to learn.
            </p>

            <div className="interest-grid">
              {interests.map((interest) => (
                <button
                  key={interest}
                  type="button"
                  className={`interest-card ${
                    selectedInterests.includes(interest) ? "selected" : ""
                  }`}
                  onClick={() => toggleInterest(interest)}
                >
                  {interest}
                </button>
              ))}
            </div>

            {error && <div className="onboarding-error">⚠️ {error}</div>}

            <div className="onboarding-actions">
              <button
                type="button"
                className="onboarding-btn secondary"
                onClick={() => setStep(1)}
                disabled={loading}
              >
                ← Back
              </button>

              <button
                type="button"
                className="onboarding-btn primary"
                onClick={goToStepThree}
                disabled={loading}
              >
                {loading ? "Saving..." : "Continue →"}
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="onboarding-content">
            <h1>What is your learning goal?</h1>

            <p className="onboarding-subtitle">
              This helps us create a better learning experience for you.
            </p>

            <div className="goal-grid">
              {goals.map((goal) => (
                <button
                  key={goal}
                  type="button"
                  className={`goal-card ${
                    selectedGoal === goal ? "selected" : ""
                  }`}
                  onClick={() => {
                    setError("");
                    setSelectedGoal(goal);
                  }}
                >
                  {goal}
                </button>
              ))}
            </div>

            {error && <div className="onboarding-error">⚠️ {error}</div>}

            <div className="onboarding-actions">
              <button
                type="button"
                className="onboarding-btn secondary"
                onClick={() => setStep(2)}
                disabled={loading}
              >
                ← Back
              </button>

              <button
                type="button"
                className="onboarding-btn primary"
                onClick={handleComplete}
                disabled={loading}
              >
                {loading ? "Saving..." : "Complete Onboarding →"}
              </button>
            </div>
          </div>
        )}
      </div>
    </main>
  );
};

export default OnboardingWizard;