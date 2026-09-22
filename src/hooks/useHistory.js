// src/hooks/useHistory.js
import { useRef, useState } from "react";

export function useHistory(initialState, { maxHistory = 100 } = {}) {
    const historyRef = useRef([initialState]);
    const indexRef = useRef(0);
    const isTimeTravelingRef = useRef(false);

    const [canUndo, setCanUndo] = useState(false);
    const [canRedo, setCanRedo] = useState(false);

    const pushRef = useRef(null);
    const undoRef = useRef(null);
    const redoRef = useRef(null);
    const resetRef = useRef(null);

    if (!pushRef.current) {
        pushRef.current = (state) => {
            if (isTimeTravelingRef.current) return;

            const history = historyRef.current;
            const index = indexRef.current;

            if (
                index >= 0 &&
                JSON.stringify(history[index]) === JSON.stringify(state)
            ) {
                return;
            }

            historyRef.current = history.slice(0, index + 1);
            historyRef.current.push(state);

            if (historyRef.current.length > maxHistory) {
                historyRef.current.shift();
            }

            indexRef.current = historyRef.current.length - 1;

            setCanUndo(indexRef.current > 0);
            setCanRedo(indexRef.current < historyRef.current.length - 1);
        };

        undoRef.current = () => {
            if (indexRef.current <= 0) return null;

            isTimeTravelingRef.current = true;
            indexRef.current -= 1;
            const state = historyRef.current[indexRef.current];

            setCanUndo(indexRef.current > 0);
            setCanRedo(indexRef.current < historyRef.current.length - 1);

            setTimeout(() => {
                isTimeTravelingRef.current = false;
            }, 0);

            return state;
        };

        redoRef.current = () => {
            if (indexRef.current >= historyRef.current.length - 1) return null;

            isTimeTravelingRef.current = true;
            indexRef.current += 1;
            const state = historyRef.current[indexRef.current];

            setCanUndo(indexRef.current > 0);
            setCanRedo(indexRef.current < historyRef.current.length - 1);

            setTimeout(() => {
                isTimeTravelingRef.current = false;
            }, 0);

            return state;
        };

        resetRef.current = (state) => {
            historyRef.current = [state];
            indexRef.current = 0;
            setCanUndo(false);
            setCanRedo(false);
        };
    }

    return {
        push: pushRef.current,
        undo: undoRef.current,
        redo: redoRef.current,
        reset: resetRef.current,
        canUndo,
        canRedo,
    };
}