import asyncio
import time
from typing import List, Dict, Any, Callable
from concurrent.futures import ThreadPoolExecutor
import threading
from app.services.cv_analysis_service import cv_analysis_service
from app.core.config import settings


class BatchCVAnalysisService:
    def __init__(self, max_concurrent_requests: int = None):
        """
        Batch CV Analysis Service with concurrent request limiting

        Args:
            max_concurrent_requests: Maximum number of concurrent requests to OpenWebUI
                                    (default: from settings.OPENWEBUI_MAX_CONCURRENT_REQUESTS)
        """
        self.max_concurrent_requests = max_concurrent_requests or settings.OPENWEBUI_MAX_CONCURRENT_REQUESTS
        self.semaphore = threading.Semaphore(self.max_concurrent_requests)
        self.avg_analysis_time = 40  # Average time per CV in seconds

    def calculate_estimated_time(self, total_cvs: int) -> Dict[str, Any]:
        """
        Calculate estimated time for batch processing

        Args:
            total_cvs: Total number of CVs to process

        Returns:
            Dictionary with time estimates
        """
        # Calculate batches
        num_batches = (total_cvs + self.max_concurrent_requests - 1) // self.max_concurrent_requests

        # Estimated time = (number of batches * avg time per CV)
        estimated_seconds = num_batches * self.avg_analysis_time

        # Convert to minutes and seconds
        estimated_minutes = estimated_seconds // 60
        remaining_seconds = estimated_seconds % 60

        return {
            "total_cvs": total_cvs,
            "concurrent_limit": self.max_concurrent_requests,
            "num_batches": num_batches,
            "estimated_seconds": estimated_seconds,
            "estimated_minutes": estimated_minutes,
            "remaining_seconds": remaining_seconds,
            "estimated_time_formatted": f"{estimated_minutes} dakika {remaining_seconds} saniye" if estimated_minutes > 0 else f"{remaining_seconds} saniye"
        }

    def analyze_single_cv(
        self,
        cv_text: str,
        filename: str,
        cv_index: int,
        progress_callback: Callable[[int, int, str], None] = None
    ) -> Dict[str, Any]:
        """
        Analyze a single CV with semaphore control

        Args:
            cv_text: CV text content
            filename: Original filename
            cv_index: Index of CV in batch
            progress_callback: Optional callback for progress updates

        Returns:
            Analysis result with metadata
        """
        start_time = time.time()

        try:
            # Acquire semaphore (wait if max concurrent requests reached)
            self.semaphore.acquire()

            if progress_callback:
                progress_callback(cv_index, -1, f"İşleniyor: {filename}")

            # Perform analysis
            result = cv_analysis_service.analyze_cv(cv_text, filename)

            elapsed_time = time.time() - start_time

            return {
                "success": True,
                "filename": filename,
                "index": cv_index,
                "result": result,
                "elapsed_time": elapsed_time,
                "error": None
            }

        except Exception as e:
            elapsed_time = time.time() - start_time
            return {
                "success": False,
                "filename": filename,
                "index": cv_index,
                "result": None,
                "elapsed_time": elapsed_time,
                "error": str(e)
            }

        finally:
            # Release semaphore
            self.semaphore.release()

            if progress_callback:
                progress_callback(cv_index, -1, f"Tamamlandı: {filename}")

    def analyze_batch(
        self,
        cv_data_list: List[Dict[str, str]],
        progress_callback: Callable[[int, int, str], None] = None
    ) -> Dict[str, Any]:
        """
        Analyze multiple CVs in batches with concurrent request limiting

        Args:
            cv_data_list: List of dicts with 'cv_text' and 'filename' keys
            progress_callback: Optional callback(current, total, message) for progress updates

        Returns:
            Dictionary with results and statistics
        """
        total_cvs = len(cv_data_list)

        if total_cvs == 0:
            return {
                "success": True,
                "total_cvs": 0,
                "successful": 0,
                "failed": 0,
                "results": [],
                "errors": [],
                "total_time": 0,
                "avg_time_per_cv": 0
            }

        # Calculate estimated time
        time_estimate = self.calculate_estimated_time(total_cvs)

        if progress_callback:
            progress_callback(0, total_cvs, f"Başlatılıyor... Tahmini süre: {time_estimate['estimated_time_formatted']}")

        start_time = time.time()
        results = []

        # Use ThreadPoolExecutor for concurrent processing
        with ThreadPoolExecutor(max_workers=self.max_concurrent_requests) as executor:
            # Submit all tasks
            futures = []
            for idx, cv_data in enumerate(cv_data_list):
                future = executor.submit(
                    self.analyze_single_cv,
                    cv_data['cv_text'],
                    cv_data['filename'],
                    idx,
                    progress_callback
                )
                futures.append(future)

            # Collect results as they complete
            completed = 0
            for future in futures:
                result = future.result()
                results.append(result)
                completed += 1

                if progress_callback:
                    progress_callback(
                        completed,
                        total_cvs,
                        f"İşlenen: {completed}/{total_cvs} - {result['filename']}"
                    )

        total_time = time.time() - start_time

        # Separate successful and failed results
        successful_results = [r for r in results if r['success']]
        failed_results = [r for r in results if not r['success']]

        return {
            "success": True,
            "total_cvs": total_cvs,
            "successful": len(successful_results),
            "failed": len(failed_results),
            "results": successful_results,
            "errors": failed_results,
            "total_time": total_time,
            "avg_time_per_cv": total_time / total_cvs if total_cvs > 0 else 0,
            "time_estimate": time_estimate
        }


# Global instance
batch_cv_analysis_service = BatchCVAnalysisService(max_concurrent_requests=3)
