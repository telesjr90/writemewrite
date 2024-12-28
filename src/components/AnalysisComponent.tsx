import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../store';
import { performStandardAnalysis } from '../features/analysisSlice';

const AnalysisComponent: React.FC = () => {
    const dispatch = useDispatch<AppDispatch>();
    const { data, loading, error } = useSelector((state: RootState) => state.analysis);

    const handleFileUpload = async (file: File) => {
        const request = {
            file,
            options: {
                // Add any analysis options here
            }
        };
        
        await dispatch(performStandardAnalysis(request));
    };

    return (
        <div>
            {loading && <div>Loading...</div>}
            {error && <div>Error: {error}</div>}
            {data && (
                <div>
                    {/* Display analysis results */}
                    <pre>{JSON.stringify(data, null, 2)}</pre>
                </div>
            )}
            <input
                type="file"
                onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                        handleFileUpload(file);
                    }
                }}
            />
        </div>
    );
};

export default AnalysisComponent; 