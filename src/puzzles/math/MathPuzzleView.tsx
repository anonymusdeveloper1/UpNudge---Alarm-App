import React, { useState, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { TextInput, Button } from 'react-native-paper';
import { PuzzleProps } from '../types';
import { MathSessionState } from './mathModule';

export const MathPuzzleView: React.FC<PuzzleProps<MathSessionState, number>> = ({ session, onSolved }) => {
    const [inputValue, setInputValue] = useState('');
    const [errorMsg, setErrorMsg] = useState<string | null>(null);
    const [isSuccessShake, setIsSuccessShake] = useState(false);

    const {
        currentQuestion,
        questionsSolved,
        requiredQuestions
    } = session.state;

    // Shake animation for errors
    const shakeAnim = useRef(new Animated.Value(0)).current;

    const triggerErrorShake = () => {
        shakeAnim.setValue(0);
        Animated.sequence([
            Animated.timing(shakeAnim, { toValue: 10, duration: 50, useNativeDriver: true }),
            Animated.timing(shakeAnim, { toValue: -10, duration: 50, useNativeDriver: true }),
            Animated.timing(shakeAnim, { toValue: 10, duration: 50, useNativeDriver: true }),
            Animated.timing(shakeAnim, { toValue: 0, duration: 50, useNativeDriver: true })
        ]).start();
    };

    const handleSubmit = async () => {
        if (!inputValue.trim()) return;

        const parsed = parseInt(inputValue, 10);
        if (isNaN(parsed)) {
            setErrorMsg('Please enter a valid number');
            triggerErrorShake();
            return;
        }

        const result = await session.submit(parsed);

        if (result.success) {
            // Puzzle is completely solved!
            setIsSuccessShake(true);
            setErrorMsg(null);
            setTimeout(() => {
                onSolved();
            }, 500); // tiny delay so user sees they got it right
        } else if (result.error) {
            // Incorrect answer
            setErrorMsg(result.error);
            setInputValue('');
            triggerErrorShake();
        } else {
            // Answer was correct, but more questions are required
            // (The session state updates automatically via reference/re-render triggers from host, 
            // though relying on host to re-render. Let's force clear the input for the next question.)
            setInputValue('');
            setErrorMsg(null);
        }
    };

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.progressText}>
                    Solved: {questionsSolved} / {requiredQuestions}
                </Text>
            </View>

            <Text style={styles.prompt}>{session.prompt}</Text>

            <Animated.View style={[styles.equationContainer, { transform: [{ translateX: shakeAnim }] }]}>
                <Text style={styles.equation}>
                    {currentQuestion.num1} {currentQuestion.operator} {currentQuestion.num2} = ?
                </Text>

                <TextInput
                    mode="outlined"
                    style={styles.input}
                    keyboardType="numeric"
                    value={inputValue}
                    onChangeText={(text) => {
                        setInputValue(text);
                        setErrorMsg(null);
                    }}
                    onSubmitEditing={handleSubmit}
                    autoFocus
                    error={!!errorMsg}
                    disabled={isSuccessShake}
                />
            </Animated.View>

            {errorMsg ? (
                <Text style={styles.errorText}>{errorMsg}</Text>
            ) : <Text style={styles.errorPlaceholder}> </Text>}

            <Button
                mode="contained"
                onPress={handleSubmit}
                style={styles.button}
                buttonColor={isSuccessShake ? "#4CAF50" : undefined}
                disabled={isSuccessShake}
                labelStyle={styles.buttonLabel}
            >
                {isSuccessShake ? "Solved!" : "Submit"}
            </Button>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        width: '100%',
        alignItems: 'center',
    },
    header: {
        marginBottom: 24,
        paddingHorizontal: 16,
        paddingVertical: 6,
        backgroundColor: 'rgba(255,255,255,0.1)',
        borderRadius: 16,
    },
    progressText: {
        color: '#4CAF50',
        fontSize: 16,
        fontWeight: 'bold',
    },
    prompt: {
        color: '#FFF',
        fontSize: 18,
        marginBottom: 24,
        textAlign: 'center',
    },
    equationContainer: {
        width: '100%',
        alignItems: 'center',
        marginBottom: 8,
    },
    equation: {
        color: '#FFF',
        fontSize: 48,
        fontWeight: '900',
        marginBottom: 24,
        letterSpacing: 2,
    },
    input: {
        width: '80%',
        backgroundColor: '#FFF',
        fontSize: 24,
        textAlign: 'center',
        height: 64,
    },
    errorText: {
        color: '#ff4444',
        fontSize: 16,
        marginBottom: 16,
        height: 20,
    },
    errorPlaceholder: {
        marginBottom: 16,
        height: 20,
    },
    button: {
        width: '80%',
        paddingVertical: 8,
        borderRadius: 8,
    },
    buttonLabel: {
        fontSize: 18,
        fontWeight: 'bold',
    }
});
