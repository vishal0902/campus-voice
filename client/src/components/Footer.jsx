import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-navy-700 bg-navy-900 text-slate-300">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-6 text-sm sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div>
          <p className="font-semibold text-white">CampusVoice - Anonymous Grievance and Feedback System</p>
          <p className="mt-1 text-xs text-slate-400">
            Developed by <span className="font-medium text-teal-300">Vishal Srivastava</span>, MCA 2nd Year, Azad
            Institute of Engineering and Technology, Lucknow, Session 2026-27.
          </p>
        </div>

        <div className="flex flex-wrap gap-4 text-xs font-medium text-slate-300">
          <Link to="/submit" className="hover:text-teal-300">
            Submit
          </Link>
          <Link to="/track" className="hover:text-teal-300">
            Track
          </Link>
          <Link to="/board" className="hover:text-teal-300">
            Public Board
          </Link>
          <Link to="/admin/login" className="hover:text-teal-300">
            Admin
          </Link>
        </div>
      </div>
    </footer>
  );
}
