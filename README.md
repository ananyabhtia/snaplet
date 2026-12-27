# Snaplet

### Developed by Ananya Bhatia and Professor Dietrich Geisler for Northwestern University

## Overview

Program tracing (or diagramming) is a common technique used to help students work through code mechanically, but it can be difficult to maintain consistent notation and deliver rapid feedback. To address these limitations, we developed Snaplet, a client-side web application designed to reduce notational ambiguity and improve evaluation speed and consistency. The tool aims to provide a concrete interface for students to describe step-by-step behavior during execution through five key objectives: (1) reducing cognitive load while tracing for students (2) reducing instructor grading hours and mental fatigue (3) improving consistency during evaluation (4) providing students a canvas for active construction rather than passive viewing and (5) zero-configuration and device-agnostic deployment and maintainability. By manipulating a drag-and-drop workspace, students can use basic building blocks to indicate changes in program memory and control flow. Snaplet programs can be exported in both human-readable and autograder-friendly formats, which enables rapid feedback when applicable, and manual grading as needed.

## Latest deployment: https://ananyabhtia.github.io/snaplet/

### Dependencies

- Node.js (v18 or later) and npm
- React 19, built with Vite
- Tailwind CSS
- CodeMirror (code editor), dnd-kit (drag and drop), jsPDF / html-to-image (export)

### Build Instructions

1. npm install
2. npm run dev --> to run locally at http://localhost:5173/snaplet/
