import React, { useState, useEffect, useRef } from 'react';
import { Passage } from '../types/index';
import api from '../services/api';
import './PassageHighlight.css';

interface PassageHighlightProps {
  passage: Passage;
  onHighlightSave?: (highlightedText: string, color: string) => void;
}

const PassageHighlight: React.FC<PassageHighlightProps> = ({ passage, onHighlightSave }) => {
  const [highlightedText, setHighlightedText] = useState<string>('');
  const [highlightColor, setHighlightColor] = useState<string>('yellow');
  const [isHighlighting, setIsHighlighting] = useState<boolean>(false);
  const [showColorPicker, setShowColorPicker] = useState<boolean>(false);
  const [saving, setSaving] = useState<boolean>(false);
  const passageTextRef = useRef<HTMLDivElement>(null);
  
  const highlightColors = [
    { name: 'Yellow', value: 'yellow', class: 'color-yellow' },
    { name: 'Green', value: 'green', class: 'color-green' },
    { name: 'Blue', value: 'blue', class: 'color-blue' },
    { name: 'Pink', value: 'pink', class: 'color-pink' },
    { name: 'Orange', value: 'orange', class: 'color-orange' }
  ];

  useEffect(() => {
    // Load any existing highlights for this passage
    if (passage.highlights && passage.highlights.length > 0) {
      // Apply highlights to the text
      applyExistingHighlights();
    }
  }, [passage]);

  const applyExistingHighlights = () => {
    if (!passageTextRef.current || !passage.highlights) return;
    
    let text = passageTextRef.current.innerHTML;
    
    // Sort highlights by length (longest first) to avoid overlapping issues
    const sortedHighlights = [...passage.highlights].sort((a, b) => 
      b.text.length - a.text.length
    );
    
    sortedHighlights.forEach(highlight => {
      const regex = new RegExp(`(${highlight.text})`, 'g');
      text = text.replace(regex, `<span class="highlight ${highlight.color}">$1</span>`);
    });
    
    passageTextRef.current.innerHTML = text;
  };

  const handleTextSelection = () => {
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0 || !passageTextRef.current) return;
    
    const selectedText = selection.toString().trim();
    if (selectedText.length > 0) {
      setHighlightedText(selectedText);
      setIsHighlighting(true);
      setShowColorPicker(true);
    }
  };

  const handleSaveHighlight = async () => {
    if (!highlightedText.trim() || !api.isAuthenticated()) return;
    
    try {
      setSaving(true);
      
      // Create new highlight data
      const newHighlight = {
        text: highlightedText,
        color: highlightColor,
        createdAt: new Date().toISOString()
      };
      
      // Update passage with new highlight
      const existingHighlights = passage.highlights || [];
      const response = await api.updatePassage(passage._id, {
        highlights: [...existingHighlights, newHighlight]
      });
      
      if (response.success && response.data) {
        // Apply the highlight to the text
        if (passageTextRef.current) {
          const text = passageTextRef.current.innerHTML;
          const regex = new RegExp(`(${highlightedText})`, 'g');
          passageTextRef.current.innerHTML = text.replace(
            regex, 
            `<span class="highlight ${highlightColor}">$1</span>`
          );
        }
        
        // Reset state
        setHighlightedText('');
        setIsHighlighting(false);
        setShowColorPicker(false);
        
        // Call callback if provided
        if (onHighlightSave) {
          onHighlightSave(highlightedText, highlightColor);
        }
      }
    } catch (error) {
      console.error('Failed to save highlight:', error);
    } finally {
      setSaving(false);
    }
  };

  const handleCancelHighlight = () => {
    setHighlightedText('');
    setIsHighlighting(false);
    setShowColorPicker(false);
  };

  const handleRemoveHighlights = async () => {
    if (!api.isAuthenticated()) return;
    
    try {
      setSaving(true);
      
      // Remove all highlights
      const response = await api.updatePassage(passage._id, {
        highlights: []
      });
      
      if (response.success && response.data && passageTextRef.current) {
        // Remove all highlight spans
        const text = passageTextRef.current.textContent || '';
        passageTextRef.current.innerHTML = text;
      }
    } catch (error) {
      console.error('Failed to remove highlights:', error);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="passage-highlight-container">
      <div 
        ref={passageTextRef}
        className="passage-text-highlightable"
        onMouseUp={handleTextSelection}
      >
        {passage.text}
      </div>

      {isHighlighting && (
        <div className="highlight-toolbar">
          <div className="highlight-info">
            <p>Selected: <strong>{highlightedText.substring(0, 50)}{highlightedText.length > 50 ? '...' : ''}</strong></p>
          </div>
          
          {showColorPicker && (
            <div className="color-picker">
              <div className="color-options">
                {highlightColors.map(color => (
                  <button
                    key={color.value}
                    className={`color-button ${color.class} ${highlightColor === color.value ? 'active' : ''}`}
                    onClick={() => setHighlightColor(color.value)}
                    title={color.name}
                  >
                    <span className="color-swatch" style={{ backgroundColor: color.value }}></span>
                  </button>
                ))}
              </div>
              <div className="highlight-actions">
                <button
                  onClick={handleSaveHighlight}
                  disabled={saving}
                  className="save-highlight"
                >
                  {saving ? 'Saving...' : 'Save Highlight'}
                </button>
                <button
                  onClick={handleCancelHighlight}
                  disabled={saving}
                  className="cancel-highlight"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {passage.highlights && passage.highlights.length > 0 && (
        <div className="highlight-summary">
          <p>
            <strong>{passage.highlights.length}</strong> highlight(s) applied to this passage
            <button 
              onClick={handleRemoveHighlights}
              disabled={saving}
              className="remove-highlights"
            >
              {saving ? 'Removing...' : 'Remove All'}
            </button>
          </p>
        </div>
      )}
    </div>
  );
};

export default PassageHighlight;