import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';

interface TriviaTestProps {
  onComplete: (result: any) => void;
  onCancel: () => void;
}

interface TriviaQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  category: string;
}

const QUESTIONS: TriviaQuestion[] = [
  {
    question: 'What is the capital of France?',
    options: ['London', 'Berlin', 'Paris', 'Madrid'],
    correctIndex: 2,
    category: 'Geography',
  },
  {
    question: 'How many planets are in the Solar System?',
    options: ['7', '8', '9', '10'],
    correctIndex: 1,
    category: 'Science',
  },
  {
    question: 'Who painted the Mona Lisa?',
    options: ['Michelangelo', 'Raphael', 'Donatello', 'Leonardo da Vinci'],
    correctIndex: 3,
    category: 'Art',
  },
  {
    question: 'What is the chemical symbol for gold?',
    options: ['Go', 'Gd', 'Au', 'Ag'],
    correctIndex: 2,
    category: 'Science',
  },
  {
    question: 'In what year did World War II end?',
    options: ['1943', '1944', '1945', '1946'],
    correctIndex: 2,
    category: 'History',
  },
  {
    question: 'Which ocean is the largest?',
    options: ['Atlantic', 'Indian', 'Arctic', 'Pacific'],
    correctIndex: 3,
    category: 'Geography',
  },
  {
    question: 'How many sides does a hexagon have?',
    options: ['5', '6', '7', '8'],
    correctIndex: 1,
    category: 'Math',
  },
  {
    question: 'Who wrote "Romeo and Juliet"?',
    options: ['Charles Dickens', 'William Shakespeare', 'Jane Austen', 'Mark Twain'],
    correctIndex: 1,
    category: 'Literature',
  },
  {
    question: 'What is the hardest natural substance on Earth?',
    options: ['Quartz', 'Titanium', 'Diamond', 'Obsidian'],
    correctIndex: 2,
    category: 'Science',
  },
  {
    question: 'What language is spoken in Brazil?',
    options: ['Spanish', 'Portuguese', 'French', 'English'],
    correctIndex: 1,
    category: 'Geography',
  },
  {
    question: 'Which element has the atomic number 1?',
    options: ['Helium', 'Oxygen', 'Hydrogen', 'Carbon'],
    correctIndex: 2,
    category: 'Science',
  },
  {
    question: 'Who developed the theory of general relativity?',
    options: ['Isaac Newton', 'Niels Bohr', 'Albert Einstein', 'Stephen Hawking'],
    correctIndex: 2,
    category: 'Science',
  },
  {
    question: 'What is the tallest mountain in the world?',
    options: ['K2', 'Kangchenjunga', 'Mount Everest', 'Lhotse'],
    correctIndex: 2,
    category: 'Geography',
  },
  {
    question: 'How many bones are in the adult human body?',
    options: ['186', '196', '206', '216'],
    correctIndex: 2,
    category: 'Biology',
  },
  {
    question: 'Which country invented the printing press?',
    options: ['China', 'Germany', 'France', 'England'],
    correctIndex: 1,
    category: 'History',
  },
  {
    question: 'What is the smallest country in the world?',
    options: ['Monaco', 'San Marino', 'Vatican City', 'Liechtenstein'],
    correctIndex: 2,
    category: 'Geography',
  },
  {
    question: 'Who composed "The Four Seasons"?',
    options: ['Bach', 'Mozart', 'Vivaldi', 'Beethoven'],
    correctIndex: 2,
    category: 'Music',
  },
  {
    question: 'What is the speed of light (approximately)?',
    options: ['300,000 km/s', '150,000 km/s', '30,000 km/s', '3,000 km/s'],
    correctIndex: 0,
    category: 'Science',
  },
  {
    question: 'Which planet is known as the Red Planet?',
    options: ['Venus', 'Jupiter', 'Saturn', 'Mars'],
    correctIndex: 3,
    category: 'Science',
  },
  {
    question: 'In which city is the Colosseum located?',
    options: ['Athens', 'Rome', 'Istanbul', 'Cairo'],
    correctIndex: 1,
    category: 'History',
  },
];

interface AnswerRecord {
  questionIndex: number;
  chosen: number;
  correct: boolean;
  responseMs: number;
}

export default function TriviaTest({ onComplete, onCancel }: TriviaTestProps) {
  const [phase, setPhase] = useState<'intro' | 'question' | 'results'>('intro');
  const [cursor, setCursor] = useState(0);
  const [answers, setAnswers] = useState<AnswerRecord[]>([]);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const questionStartRef = useRef<number>(0);

  const currentQ = QUESTIONS[cursor];
  const totalQuestions = QUESTIONS.length;

  function start() {
    setCursor(0);
    setAnswers([]);
    setSelectedOption(null);
    setShowFeedback(false);
    setPhase('question');
    questionStartRef.current = Date.now();
  }

  function handleAnswer(optionIndex: number) {
    if (showFeedback) return;
    const responseMs = Date.now() - questionStartRef.current;
    const correct = optionIndex === currentQ.correctIndex;
    setSelectedOption(optionIndex);
    setShowFeedback(true);

    const record: AnswerRecord = {
      questionIndex: cursor,
      chosen: optionIndex,
      correct,
      responseMs,
    };

    const newAnswers = [...answers, record];

    setTimeout(() => {
      if (cursor + 1 < totalQuestions) {
        setCursor(cursor + 1);
        setSelectedOption(null);
        setShowFeedback(false);
        questionStartRef.current = Date.now();
        setAnswers(newAnswers);
      } else {
        setAnswers(newAnswers);
        finishTest(newAnswers);
      }
    }, 900);
  }

  function finishTest(finalAnswers: AnswerRecord[]) {
    setPhase('results');
    const correct = finalAnswers.filter((a) => a.correct).length;
    const score = Math.round((correct / totalQuestions) * 100);
    const avgResponseMs = Math.round(
      finalAnswers.reduce((s, a) => s + a.responseMs, 0) / finalAnswers.length
    );
    onComplete({ score, correct, total: totalQuestions, avgResponseMs });
  }

  function getOptionStyle(index: number) {
    if (!showFeedback) return styles.option;
    if (index === currentQ.correctIndex) return [styles.option, styles.optionCorrect];
    if (index === selectedOption && index !== currentQ.correctIndex)
      return [styles.option, styles.optionWrong];
    return [styles.option, styles.optionDimmed];
  }

  function getOptionTextStyle(index: number) {
    if (!showFeedback) return styles.optionText;
    if (index === currentQ.correctIndex) return [styles.optionText, styles.optionTextHighlight];
    if (index === selectedOption && index !== currentQ.correctIndex)
      return [styles.optionText, styles.optionTextHighlight];
    return styles.optionText;
  }

  if (phase === 'intro') {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>General Knowledge Trivia</Text>
        <Text style={styles.description}>
          20 multiple-choice questions across science, history, geography, and more.
          Answer as accurately as you can — your score and response times are tracked over time.
        </Text>
        <TouchableOpacity style={styles.primaryBtn} onPress={start}>
          <Text style={styles.primaryBtnText}>Start</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.cancelBtn} onPress={onCancel}>
          <Text style={styles.cancelBtnText}>Cancel</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (phase === 'question') {
    return (
      <ScrollView contentContainerStyle={styles.questionContainer}>
        <View style={styles.progressRow}>
          <Text style={styles.progressText}>
            Question {cursor + 1} / {totalQuestions}
          </Text>
          <View style={styles.progressBarOuter}>
            <View style={[styles.progressBarInner, { width: `${((cursor) / totalQuestions) * 100}%` }]} />
          </View>
        </View>

        <View style={styles.categoryBadge}>
          <Text style={styles.categoryText}>{currentQ.category}</Text>
        </View>

        <Text style={styles.questionText}>{currentQ.question}</Text>

        <View style={styles.optionsContainer}>
          {currentQ.options.map((option, i) => (
            <TouchableOpacity
              key={i}
              style={getOptionStyle(i)}
              onPress={() => handleAnswer(i)}
              activeOpacity={showFeedback ? 1 : 0.7}
            >
              <Text style={styles.optionLetter}>
                {['A', 'B', 'C', 'D'][i]}
              </Text>
              <Text style={getOptionTextStyle(i)}>{option}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity style={styles.cancelBtn} onPress={onCancel}>
          <Text style={styles.cancelBtnText}>Quit</Text>
        </TouchableOpacity>
      </ScrollView>
    );
  }

  // Results phase — shown briefly then onComplete fires, but render anyway
  const correct = answers.filter((a) => a.correct).length;
  const score = Math.round((correct / totalQuestions) * 100);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Done!</Text>
      <Text style={styles.scoreLabel}>{score}%</Text>
      <Text style={styles.scoreSubLabel}>
        {correct} / {totalQuestions} correct
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
    backgroundColor: '#f8f9fa',
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 16,
    textAlign: 'center',
  },
  description: {
    fontSize: 15,
    color: '#6b7280',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 40,
  },
  primaryBtn: {
    backgroundColor: '#EC4899',
    paddingVertical: 14,
    paddingHorizontal: 48,
    borderRadius: 12,
    marginBottom: 12,
  },
  primaryBtnText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
  },
  cancelBtn: {
    paddingVertical: 12,
    paddingHorizontal: 24,
  },
  cancelBtnText: {
    color: '#6b7280',
    fontSize: 16,
  },
  questionContainer: {
    padding: 24,
    paddingTop: 48,
    backgroundColor: '#f8f9fa',
    flexGrow: 1,
  },
  progressRow: {
    marginBottom: 20,
  },
  progressText: {
    fontSize: 13,
    color: '#6b7280',
    marginBottom: 6,
  },
  progressBarOuter: {
    height: 6,
    backgroundColor: '#e5e7eb',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressBarInner: {
    height: 6,
    backgroundColor: '#EC4899',
    borderRadius: 3,
  },
  categoryBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#fce7f3',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    marginBottom: 16,
  },
  categoryText: {
    fontSize: 12,
    color: '#be185d',
    fontWeight: '600',
  },
  questionText: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1f2937',
    marginBottom: 28,
    lineHeight: 28,
  },
  optionsContainer: {
    gap: 12,
    marginBottom: 32,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    borderWidth: 2,
    borderColor: '#e5e7eb',
    gap: 12,
  },
  optionCorrect: {
    borderColor: '#10b981',
    backgroundColor: '#ecfdf5',
  },
  optionWrong: {
    borderColor: '#ef4444',
    backgroundColor: '#fef2f2',
  },
  optionDimmed: {
    opacity: 0.45,
  },
  optionLetter: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#f3f4f6',
    textAlign: 'center',
    lineHeight: 28,
    fontSize: 13,
    fontWeight: '700',
    color: '#374151',
  },
  optionText: {
    fontSize: 16,
    color: '#374151',
    flex: 1,
  },
  optionTextHighlight: {
    fontWeight: '700',
    color: '#111827',
  },
  scoreLabel: {
    fontSize: 64,
    fontWeight: '800',
    color: '#EC4899',
  },
  scoreSubLabel: {
    fontSize: 18,
    color: '#6b7280',
    marginTop: 8,
  },
});
