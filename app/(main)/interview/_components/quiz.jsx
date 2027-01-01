"use client";

import { useState, useEffect } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { Loader2, MessageSquareText, ListChecks, Sparkles } from "lucide-react";
import {
  evaluateOpenAnswer,
  generateOpenQuestion,
  generateQuiz,
  saveQuizResult,
} from "@/actions/interview";
import QuizResult from "./quiz-result";
import useFetch from "@/hooks/use-fetch";
import { Skeleton } from "@/components/ui/skeleton";

const CATEGORIES = ["Technical", "Behavioral", "System Design"];
const DIFFICULTIES = ["Junior", "Mid-Level", "Senior"];
const COUNTS = [5, 10, 15];

export default function Quiz() {
  const [practiceMode, setPracticeMode] = useState("mcq"); // "mcq" | "open"
  const [category, setCategory] = useState("Technical");
  const [difficulty, setDifficulty] = useState("Mid-Level");
  const [questionCount, setQuestionCount] = useState(10);

  // MCQ state
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [showExplanation, setShowExplanation] = useState(false);

  // Open-ended STAR state
  const [openQuestion, setOpenQuestion] = useState("");
  const [openAnswer, setOpenAnswer] = useState("");
  const [openEval, setOpenEval] = useState(null);
  const [loadingOpenQ, setLoadingOpenQ] = useState(false);
  const [evaluating, setEvaluating] = useState(false);

  const {
    loading: generatingQuiz,
    fn: generateQuizFn,
    data: quizData,
  } = useFetch(generateQuiz);

  const {
    loading: savingResult,
    fn: saveQuizResultFn,
    data: resultData,
    setData: setResultData,
  } = useFetch(saveQuizResult);

  useEffect(() => {
    if (quizData) {
      setAnswers(new Array(quizData.length).fill(null));
    }
  }, [quizData]);

  const handleAnswer = (answer) => {
    const newAnswers = [...answers];
    newAnswers[currentQuestion] = answer;
    setAnswers(newAnswers);
  };

  const handleNext = () => {
    if (currentQuestion < quizData.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
      setShowExplanation(false);
    } else {
      finishQuiz();
    }
  };

  const finishQuiz = async () => {
    const res = await saveQuizResultFn(quizData, answers, category);
    if (res) toast.success("Quiz completed!");
  };

  const startMcq = () => {
    setCurrentQuestion(0);
    setAnswers([]);
    setShowExplanation(false);
    setResultData(null);
    generateQuizFn({ category, difficulty, questionCount });
  };

  const startOpenCoach = async () => {
    setLoadingOpenQ(true);
    setOpenEval(null);
    setOpenAnswer("");
    try {
      const res = await generateOpenQuestion({ category, difficulty });
      setOpenQuestion(res.question);
    } catch (err) {
      toast.error(err.message || "Failed to generate prompt");
    } finally {
      setLoadingOpenQ(false);
    }
  };

  const submitOpenAnswer = async () => {
    if (openAnswer.trim().length < 20) {
      toast.error("Please write at least a couple of sentences (20+ chars).");
      return;
    }
    setEvaluating(true);
    try {
      const res = await evaluateOpenAnswer({
        question: openQuestion,
        answer: openAnswer,
        category,
        difficulty,
      });
      setOpenEval(res.evaluation);
      toast.success("Answer scored & saved to your history!");
    } catch (err) {
      toast.error(err.message || "Failed to evaluate answer");
    } finally {
      setEvaluating(false);
    }
  };

  if (generatingQuiz || loadingOpenQ) {
    return (
      <Card className="mx-2">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Loader2 className="h-5 w-5 animate-spin text-primary" />
            Generating {difficulty} {category} prompt...
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <Skeleton className="h-6 w-3/4" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </CardContent>
      </Card>
    );
  }

  // Completed MCQ Results
  if (resultData) {
    return (
      <div className="mx-2">
        <QuizResult result={resultData} onStartNew={startMcq} />
      </div>
    );
  }

  // Active Open-Ended STAR Coach view
  if (practiceMode === "open" && openQuestion) {
    return (
      <Card className="mx-2">
        <CardHeader>
          <CardDescription className="uppercase tracking-wider text-xs font-semibold text-sky-600 dark:text-sky-400">
            {difficulty} · {category} · Open-Ended Coach
          </CardDescription>
          <CardTitle className="text-xl leading-snug">{openQuestion}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          {!openEval ? (
            <div className="space-y-2">
              <Label htmlFor="open-answer">Your Response (aim for STAR structure)</Label>
              <Textarea
                id="open-answer"
                value={openAnswer}
                onChange={(e) => setOpenAnswer(e.target.value)}
                placeholder="Situation → Task → Action → Result (include metrics when you can)..."
                className="min-h-[160px]"
              />
            </div>
          ) : (
            <div className="space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold">Overall Score</span>
                  <span className="text-2xl font-bold tabular-nums">
                    {Math.round(openEval.overallScore)}%
                  </span>
                </div>
                <Progress value={openEval.overallScore} />
              </div>

              <div className="grid grid-cols-3 gap-3">
                {[
                  { label: "Clarity", val: openEval.clarity },
                  { label: "Depth", val: openEval.depth },
                  { label: "Structure", val: openEval.structure },
                ].map((m) => (
                  <div
                    key={m.label}
                    className="rounded-lg border bg-muted/40 p-3 text-center"
                  >
                    <p className="text-2xl font-bold tabular-nums">{m.val}</p>
                    <p className="text-xs text-muted-foreground">{m.label} / 10</p>
                  </div>
                ))}
              </div>

              <div className="rounded-lg bg-muted p-4 space-y-1.5">
                <p className="text-sm font-semibold">Coaching Feedback</p>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {openEval.feedback}
                </p>
              </div>

              {openEval.strongerExample && (
                <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/5 p-4 space-y-1.5">
                  <p className="text-sm font-semibold text-emerald-700 dark:text-emerald-300">
                    High-Scoring Example Answer
                  </p>
                  <p className="text-sm text-foreground/90 leading-relaxed">
                    {openEval.strongerExample}
                  </p>
                </div>
              )}
            </div>
          )}
        </CardContent>
        <CardFooter className="flex flex-wrap justify-between gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setOpenQuestion("");
              setOpenEval(null);
            }}
          >
            Back to Setup
          </Button>
          {openEval ? (
            <Button type="button" onClick={startOpenCoach}>
              <Sparkles className="mr-1.5 h-4 w-4" />
              Next Prompt
            </Button>
          ) : (
            <Button
              type="button"
              disabled={evaluating || openAnswer.trim().length < 20}
              onClick={submitOpenAnswer}
            >
              {evaluating ? (
                <>
                  <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
                  Scoring...
                </>
              ) : (
                <>
                  <Sparkles className="mr-1.5 h-4 w-4" />
                  Evaluate Answer
                </>
              )}
            </Button>
          )}
        </CardFooter>
      </Card>
    );
  }

  // Pre-Quiz Setup Screen
  if (!quizData) {
    return (
      <Card className="mx-2">
        <CardHeader>
          <CardTitle>Configure Your Practice Session</CardTitle>
          <CardDescription>
            Choose a format, focus area, and level tailored to your onboarding
            profile.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Format Toggle */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setPracticeMode("mcq")}
              className={`flex items-start gap-3 rounded-xl border p-4 text-left transition-colors ${
                practiceMode === "mcq"
                  ? "border-primary bg-primary/5"
                  : "border-border hover:bg-muted/50"
              }`}
            >
              <ListChecks className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
              <div>
                <p className="font-semibold text-sm">Multiple-Choice Quiz</p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Fast, scored drill with explanations
                </p>
              </div>
            </button>
            <button
              type="button"
              onClick={() => setPracticeMode("open")}
              className={`flex items-start gap-3 rounded-xl border p-4 text-left transition-colors ${
                practiceMode === "open"
                  ? "border-primary bg-primary/5"
                  : "border-border hover:bg-muted/50"
              }`}
            >
              <MessageSquareText className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
              <div>
                <p className="font-semibold text-sm">Open-Ended STAR Coach</p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  AI grades Clarity, Depth &amp; Structure
                </p>
              </div>
            </button>
          </div>

          {/* Category */}
          <div className="space-y-2">
            <Label className="text-xs uppercase tracking-wider text-muted-foreground">
              Category
            </Label>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((c) => (
                <Button
                  key={c}
                  type="button"
                  size="sm"
                  variant={category === c ? "default" : "outline"}
                  onClick={() => setCategory(c)}
                >
                  {c}
                </Button>
              ))}
            </div>
          </div>

          {/* Difficulty */}
          <div className="space-y-2">
            <Label className="text-xs uppercase tracking-wider text-muted-foreground">
              Difficulty
            </Label>
            <div className="flex flex-wrap gap-2">
              {DIFFICULTIES.map((d) => (
                <Button
                  key={d}
                  type="button"
                  size="sm"
                  variant={difficulty === d ? "default" : "outline"}
                  onClick={() => setDifficulty(d)}
                >
                  {d}
                </Button>
              ))}
            </div>
          </div>

          {/* Question Count (MCQ only) */}
          {practiceMode === "mcq" && (
            <div className="space-y-2">
              <Label className="text-xs uppercase tracking-wider text-muted-foreground">
                Questions
              </Label>
              <div className="flex flex-wrap gap-2">
                {COUNTS.map((n) => (
                  <Button
                    key={n}
                    type="button"
                    size="sm"
                    variant={questionCount === n ? "default" : "outline"}
                    onClick={() => setQuestionCount(n)}
                  >
                    {n} Questions
                  </Button>
                ))}
              </div>
            </div>
          )}
        </CardContent>
        <CardFooter>
          <Button
            onClick={practiceMode === "open" ? startOpenCoach : startMcq}
            className="w-full"
          >
            {practiceMode === "open" ? "Start Coaching Prompt" : "Start Quiz"}
          </Button>
        </CardFooter>
      </Card>
    );
  }

  // Active MCQ Question
  const question = quizData[currentQuestion];

  return (
    <Card className="mx-2">
      <CardHeader>
        <CardDescription className="text-xs font-semibold uppercase tracking-wider text-sky-600 dark:text-sky-400">
          {difficulty} · {category}
        </CardDescription>
        <CardTitle>
          Question {currentQuestion + 1} of {quizData.length}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-lg font-medium">{question.question}</p>
        <RadioGroup
          onValueChange={handleAnswer}
          value={answers[currentQuestion] ?? ""}
          disabled={showExplanation}
          className="space-y-2"
        >
          {question.options.map((option, index) => (
            <div key={index} className="flex items-center space-x-2">
              <RadioGroupItem
                value={option}
                id={`option-${index}`}
                disabled={showExplanation}
              />
              <Label
                htmlFor={`option-${index}`}
                className={
                  showExplanation ? "cursor-not-allowed opacity-80" : "cursor-pointer"
                }
              >
                {option}
              </Label>
            </div>
          ))}
        </RadioGroup>

        {showExplanation && (
          <div className="mt-4 rounded-lg bg-muted p-4">
            <p className="font-medium">Explanation:</p>
            <p className="text-muted-foreground">{question.explanation}</p>
          </div>
        )}
      </CardContent>
      <CardFooter className="flex justify-between">
        {!showExplanation && (
          <Button
            onClick={() => setShowExplanation(true)}
            variant="outline"
            disabled={!answers[currentQuestion]}
          >
            Show Explanation
          </Button>
        )}
        <Button
          onClick={handleNext}
          disabled={!answers[currentQuestion] || savingResult}
          className="ml-auto"
        >
          {savingResult ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Saving...
            </>
          ) : currentQuestion < quizData.length - 1 ? (
            "Next Question"
          ) : (
            "Finish Quiz"
          )}
        </Button>
      </CardFooter>
    </Card>
  );
}
