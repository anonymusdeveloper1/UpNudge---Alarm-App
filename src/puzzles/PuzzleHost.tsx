import React, { useMemo } from 'react';
import { View, StyleSheet, Text } from 'react-native';
import { PuzzleModule } from './types';

interface PuzzleHostProps {
    /** The puzzle module to host */
    module: PuzzleModule;
    /** Callback fired when the hosted puzzle is solved successfully */
    onSolved: () => void;
    /** Configuration options for initializing the session (optional) */
    options?: any;
}

/**
 * A generic host component that creates a puzzle session for a given module,
 * and renders that module's UI component inside itself.
 * It abstracts away session management from the screen layer.
 */
export const PuzzleHost: React.FC<PuzzleHostProps> = ({ module, onSolved, options }) => {

    // Create the session exactly once when the host mounts for this module.
    // If the module changes, a new session is created.
    const session = useMemo(() => {
        return module.createSession(options);
    }, [module, options]);

    // Safety check just in case
    if (!session || !module.Component) {
        return (
            <View style={styles.errorContainer}>
                <Text style={styles.errorText}>Failed to load puzzle component.</Text>
            </View>
        );
    }

    const PuzzleUI = module.Component;

    return (
        <View style={styles.hostContainer}>
            <PuzzleUI session={session} onSolved={onSolved} />
        </View>
    );
};

const styles = StyleSheet.create({
    hostContainer: {
        flex: 1,
        width: '100%',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#1E1E1E',
        borderRadius: 16,
        padding: 16,
        marginBottom: 40,
        // Optional subtle shadow or border here
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 6,
        elevation: 8,
    },
    errorContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
    },
    errorText: {
        color: '#ff4444',
        fontSize: 16,
    }
});
