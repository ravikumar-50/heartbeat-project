// Simple in-memory storage for demo mode when MongoDB isn't available
class InMemoryStore {
    private users: Map<string, any> = new Map();
    private couples: Map<string, any> = new Map();
    private onboarding: Map<string, any> = new Map();
    private tasks: Map<string, any> = new Map();
    private feedback: Map<string, any> = new Map();

    // User operations
    createUser(user: any) {
        this.users.set(user.email, { ...user, _id: this.generateId(), createdAt: new Date() });
        return this.users.get(user.email);
    }

    findUserByEmail(email: string) {
        return this.users.get(email) || null;
    }

    findUserById(id: string) {
        for (const user of this.users.values()) {
            if (user._id === id) return user;
        }
        return null;
    }

    updateUser(id: string, updates: any) {
        const user = this.findUserById(id);
        if (user) {
            Object.assign(user, updates);
        }
        return user;
    }

    // Couple operations
    createCouple(couple: any) {
        const id = this.generateId();
        this.couples.set(id, { ...couple, _id: id, createdAt: new Date() });
        return this.couples.get(id);
    }

    findCoupleById(id: string) {
        return this.couples.get(id) || null;
    }

    findCoupleByInviteCode(code: string) {
        for (const couple of this.couples.values()) {
            if (couple.inviteCode === code) return couple;
        }
        return null;
    }

    updateCouple(id: string, updates: any) {
        const couple = this.couples.get(id);
        if (couple) {
            Object.assign(couple, updates);
        }
        return couple;
    }

    // Onboarding operations
    createOnboarding(data: any) {
        const id = this.generateId();
        this.onboarding.set(id, { ...data, _id: id, createdAt: new Date() });
        return this.onboarding.get(id);
    }

    findOnboardingByUserId(userId: string) {
        for (const onboarding of this.onboarding.values()) {
            if (onboarding.userId === userId) return onboarding;
        }
        return null;
    }

    findOnboardingByCoupleId(coupleId: string) {
        const results = [];
        for (const onboarding of this.onboarding.values()) {
            if (onboarding.coupleId === coupleId) {
                results.push(onboarding);
            }
        }
        return results;
    }

    // Task operations
    createTask(task: any) {
        const id = this.generateId();
        this.tasks.set(id, { ...task, _id: id, generatedAt: new Date(), status: task.status || 'active' });
        return this.tasks.get(id);
    }

    findTaskById(id: string) {
        return this.tasks.get(id) || null;
    }

    findTasksByCoupleId(coupleId: string) {
        const results = [];
        for (const task of this.tasks.values()) {
            if (task.coupleId === coupleId) {
                results.push(task);
            }
        }
        return results.sort((a, b) => b.generatedAt.getTime() - a.generatedAt.getTime());
    }

    findTodayTaskByCoupleId(coupleId: string) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        for (const task of this.tasks.values()) {
            if (task.coupleId === coupleId) {
                const taskDate = new Date(task.generatedAt);
                taskDate.setHours(0, 0, 0, 0);
                if (taskDate.getTime() === today.getTime()) {
                    return task;
                }
            }
        }
        return null;
    }

    updateTask(id: string, updates: any) {
        const task = this.tasks.get(id);
        if (task) {
            Object.assign(task, updates);
        }
        return task;
    }

    // Feedback operations
    createFeedback(feedback: any) {
        const id = this.generateId();
        this.feedback.set(id, { ...feedback, _id: id, submittedAt: new Date() });
        return this.feedback.get(id);
    }

    findFeedbackByTaskId(taskId: string) {
        const results = [];
        for (const feedback of this.feedback.values()) {
            if (feedback.taskId === taskId) {
                results.push(feedback);
            }
        }
        return results;
    }

    findFeedbackByCoupleId(coupleId: string, limit?: number) {
        const results = [];
        for (const feedback of this.feedback.values()) {
            if (feedback.coupleId === coupleId) {
                results.push(feedback);
            }
        }
        const sorted = results.sort((a, b) => b.submittedAt.getTime() - a.submittedAt.getTime());
        return limit ? sorted.slice(0, limit) : sorted;
    }

    // Helper
    private generateId() {
        return Math.random().toString(36).substr(2, 9) + Date.now().toString(36);
    }

    // Clear all data
    clear() {
        this.users.clear();
        this.couples.clear();
        this.onboarding.clear();
        this.tasks.clear();
        this.feedback.clear();
    }
}

export default new InMemoryStore();
