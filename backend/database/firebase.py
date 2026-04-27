"""Firebase Firestore database connection and operations."""

import os
from typing import List, Dict, Any, Optional
from google.cloud import firestore
from google.oauth2 import service_account


class FirebaseDB:
    """Firebase Firestore database handler."""

    def __init__(self):
        """Initialize Firebase connection."""
        self.db = None
        self.initialize()

    def initialize(self) -> None:
        """Initialize Firestore connection."""
        credentials_path = os.getenv("GOOGLE_APPLICATION_CREDENTIALS")

        if credentials_path and os.path.exists(credentials_path):
            credentials = service_account.Credentials.from_service_account_file(
                credentials_path
            )
            self.db = firestore.Client(credentials=credentials, project="solution-82b83")
        else:
            # Fallback to emulator or local testing
            self.db = firestore.Client(project="demo-project")

    # ==================== NGO Issues ====================

    def add_issue(self, issue_data: Dict[str, Any]) -> str:
        """Add a new issue to Firestore."""
        doc_ref = self.db.collection("issues").add(issue_data)
        return doc_ref[1].id

    def get_issue(self, issue_id: str) -> Optional[Dict[str, Any]]:
        """Get a single issue by ID."""
        doc = self.db.collection("issues").document(issue_id).get()
        return doc.to_dict() if doc.exists else None

    def get_all_issues(self) -> List[Dict[str, Any]]:
        """Get all issues from Firestore."""
        issues = self.db.collection("issues").stream()
        return [
            {**doc.to_dict(), "id": doc.id}
            for doc in issues
        ]

    def get_pending_issues(self) -> List[Dict[str, Any]]:
        """Get all pending issues (not yet assigned)."""
        issues = (
            self.db.collection("issues")
            .where("status", "==", "pending")
            .stream()
        )
        return [
            {**doc.to_dict(), "id": doc.id}
            for doc in issues
        ]

    def update_issue(self, issue_id: str, update_data: Dict[str, Any]) -> bool:
        """Update an existing issue."""
        self.db.collection("issues").document(issue_id).update(update_data)
        return True

    def delete_issue(self, issue_id: str) -> bool:
        """Delete an issue."""
        self.db.collection("issues").document(issue_id).delete()
        return True

    def batch_add_issues(self, issues: List[Dict[str, Any]]) -> List[str]:
        """Batch add multiple issues."""
        batch = self.db.batch()
        ids = []

        for issue in issues:
            doc_ref = self.db.collection("issues").document()
            batch.create(doc_ref, issue)
            ids.append(doc_ref.id)

        batch.commit()
        return ids

    # ==================== Volunteers ====================

    def add_volunteer(self, volunteer_data: Dict[str, Any]) -> str:
        """Add a new volunteer to Firestore."""
        doc_ref = self.db.collection("volunteers").add(volunteer_data)
        return doc_ref[1].id

    def get_volunteer(self, volunteer_id: str) -> Optional[Dict[str, Any]]:
        """Get a single volunteer by ID."""
        doc = self.db.collection("volunteers").document(volunteer_id).get()
        return doc.to_dict() if doc.exists else None

    def get_all_volunteers(self) -> List[Dict[str, Any]]:
        """Get all volunteers from Firestore."""
        volunteers = self.db.collection("volunteers").stream()
        return [
            {**doc.to_dict(), "id": doc.id}
            for doc in volunteers
        ]

    def get_available_volunteers(self) -> List[Dict[str, Any]]:
        """Get volunteers who are not currently assigned."""
        volunteers = (
            self.db.collection("volunteers")
            .where("status", "==", "available")
            .stream()
        )
        return [
            {**doc.to_dict(), "id": doc.id}
            for doc in volunteers
        ]

    def update_volunteer(self, volunteer_id: str, update_data: Dict[str, Any]) -> bool:
        """Update an existing volunteer."""
        self.db.collection("volunteers").document(volunteer_id).update(update_data)
        return True

    # ==================== Tasks ====================

    def create_task(self, task_data: Dict[str, Any]) -> str:
        """Create a new task assignment."""
        doc_ref = self.db.collection("tasks").add(task_data)
        return doc_ref[1].id

    def get_tasks_by_volunteer(self, volunteer_id: str) -> List[Dict[str, Any]]:
        """Get all tasks assigned to a volunteer."""
        tasks = (
            self.db.collection("tasks")
            .where("volunteer_id", "==", volunteer_id)
            .stream()
        )
        return [
            {**doc.to_dict(), "id": doc.id}
            for doc in tasks
        ]

    def get_pending_tasks(self) -> List[Dict[str, Any]]:
        """Get all pending tasks."""
        tasks = (
            self.db.collection("tasks")
            .where("status", "==", "assigned")
            .stream()
        )
        return [
            {**doc.to_dict(), "id": doc.id}
            for doc in tasks
        ]


# Singleton instance
db = FirebaseDB()
