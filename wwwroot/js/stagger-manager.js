/**
 * StaggerManager - Handles sequential animations for groups of elements
 * 
 * Responsibilities:
 * - Detect stagger containers
 * - Calculate stagger delays for child elements
 * - Coordinate sequential animations
 * - Support different stagger patterns (linear, wave, center-out)
 */
class StaggerManager {
    constructor(controller) {
        this.controller = controller;
        this.staggerContainers = new Map();
        this.defaultStaggerDelay = 100; // milliseconds
        
        // Error tracking
        this.errorCount = 0;
        this.lastError = null;
    }
    
    /**
     * Handle errors with graceful degradation
     * @private
     * @param {Error} error - The error object
     * @param {string} context - Context where error occurred
     * @param {HTMLElement} element - Related element (optional)
     */
    _handleError(error, context, element = null) {
        this.errorCount++;
        this.lastError = { error, context, element, timestamp: Date.now() };
        
        // Log in debug mode
        if (this.controller.options.debug) {
            console.error(`[StaggerManager] ${context}:`, error, element);
        }
        
        // Emit error event through controller
        if (this.controller._emit) {
            this.controller._emit('error', {
                source: 'StaggerManager',
                type: context,
                error: error.message || error,
                element
            });
        }
        
        // Graceful degradation - apply default linear stagger
        if (element && context.includes('DELAY_CALCULATION')) {
            try {
                const index = parseInt(element.getAttribute('data-stagger-index')) || 0;
                const delay = index * this.defaultStaggerDelay;
                element.setAttribute('data-animation-delay', delay);
            } catch (fallbackError) {
                // Last resort - no stagger delay
                if (this.controller.options.debug) {
                    console.error('[StaggerManager] Fallback also failed:', fallbackError);
                }
            }
        }
    }
    
    /**
     * Log debug messages
     * @private
     */
    _log(...args) {
        if (this.controller.options.debug) {
            console.log('[StaggerManager]', ...args);
        }
    }

    /**
     * Detect all stagger containers in the document
     * @returns {Array<HTMLElement>} Array of stagger container elements
     */
    detectStaggerContainers() {
        try {
            const containers = document.querySelectorAll('.stagger-container');
            const detectedContainers = [];

            containers.forEach(container => {
                try {
                    if (this.isStaggerContainer(container)) {
                        detectedContainers.push(container);
                        this.registerStaggerContainer(container);
                    }
                } catch (error) {
                    this._handleError(error, 'CONTAINER_DETECTION_ERROR', container);
                }
            });

            this._log(`Detected ${detectedContainers.length} stagger containers`);
            return detectedContainers;
        } catch (error) {
            this._handleError(error, 'DETECT_CONTAINERS_ERROR');
            return [];
        }
    }

    /**
     * Check if an element is a valid stagger container
     * @param {HTMLElement} element - Element to check
     * @returns {boolean} True if element is a stagger container
     */
    isStaggerContainer(element) {
        try {
            if (!element || !element.classList || !element.classList.contains('stagger-container')) {
                return false;
            }

            // Check if container has child elements with data-animate attributes
            const animatedChildren = this.getAnimatedChildren(element);
            return animatedChildren.length > 0;
        } catch (error) {
            this._handleError(error, 'IS_STAGGER_CONTAINER_ERROR', element);
            return false;
        }
    }

    /**
     * Get child elements with data-animate attributes
     * @param {HTMLElement} container - Container element
     * @returns {Array<HTMLElement>} Array of animated child elements
     */
    getAnimatedChildren(container) {
        try {
            if (!container || !container.children) {
                return [];
            }
            
            // Get direct children with data-animate, excluding nested stagger containers' children
            const children = Array.from(container.children);
            const animatedChildren = [];

            children.forEach(child => {
                try {
                    // If child has data-animate and is not inside a nested stagger container
                    if (child.hasAttribute && child.hasAttribute('data-animate')) {
                        animatedChildren.push(child);
                    } else if (child.classList && !child.classList.contains('stagger-container')) {
                        // Check deeper for animated elements not in nested stagger containers
                        if (child.querySelectorAll) {
                            const nestedAnimated = child.querySelectorAll('[data-animate]');
                            nestedAnimated.forEach(nested => {
                                try {
                                    // Only include if not inside a nested stagger container
                                    if (!this.isInsideNestedStaggerContainer(nested, container)) {
                                        animatedChildren.push(nested);
                                    }
                                } catch (error) {
                                    this._handleError(error, 'NESTED_CHILD_CHECK_ERROR', nested);
                                }
                            });
                        }
                    }
                } catch (error) {
                    this._handleError(error, 'CHILD_PROCESSING_ERROR', child);
                }
            });

            return animatedChildren;
        } catch (error) {
            this._handleError(error, 'GET_ANIMATED_CHILDREN_ERROR', container);
            return [];
        }
    }

    /**
     * Check if element is inside a nested stagger container
     * @param {HTMLElement} element - Element to check
     * @param {HTMLElement} parentContainer - Parent stagger container
     * @returns {boolean} True if inside nested stagger container
     */
    isInsideNestedStaggerContainer(element, parentContainer) {
        let current = element.parentElement;
        
        while (current && current !== parentContainer) {
            if (current.classList.contains('stagger-container')) {
                return true;
            }
            current = current.parentElement;
        }
        
        return false;
    }

    /**
     * Register a stagger container and parse its configuration
     * @param {HTMLElement} container - Container element to register
     */
    registerStaggerContainer(container) {
        try {
            if (!container) {
                throw new Error('Invalid container element');
            }
            
            const config = this.parseStaggerConfig(container);
            const children = this.getAnimatedChildren(container);

            if (children.length === 0) {
                this._log('No animated children found in container, skipping registration', container);
                return;
            }

            this.staggerContainers.set(container, {
                config,
                children,
                applied: false
            });

            // Apply stagger delays to children
            this.applyStaggerDelays(container, children);
            
            this._log('Stagger container registered:', container, config);
        } catch (error) {
            this._handleError(error, 'REGISTER_CONTAINER_ERROR', container);
        }
    }

    /**
     * Parse stagger configuration from container data attributes
     * @param {HTMLElement} container - Container element
     * @returns {Object} Stagger configuration
     */
    parseStaggerConfig(container) {
        const delay = parseInt(container.getAttribute('data-stagger-delay')) || this.defaultStaggerDelay;
        const pattern = container.getAttribute('data-stagger-pattern') || 'linear';
        const direction = container.getAttribute('data-stagger-direction') || 'forward';

        return {
            delay,
            pattern,
            direction
        };
    }

    /**
     * Get the stagger pattern for a container
     * @param {HTMLElement} container - Container element
     * @returns {string} Stagger pattern name
     */
    getStaggerPattern(container) {
        const containerData = this.staggerContainers.get(container);
        return containerData ? containerData.config.pattern : 'linear';
    }

    /**
     * Calculate stagger delay for a specific element
     * @param {HTMLElement} element - Element to calculate delay for
     * @param {number} index - Element index in the sequence
     * @param {string} pattern - Stagger pattern to use
     * @param {number} baseDelay - Base delay value
     * @param {number} totalCount - Total number of elements
     * @returns {number} Calculated delay in milliseconds
     */
    calculateStaggerDelay(element, index, pattern, baseDelay, totalCount) {
        try {
            // Validate inputs
            if (typeof index !== 'number' || index < 0) {
                throw new Error(`Invalid index: ${index}`);
            }
            
            if (typeof baseDelay !== 'number' || baseDelay < 0) {
                throw new Error(`Invalid baseDelay: ${baseDelay}`);
            }
            
            switch (pattern) {
                case 'linear':
                    return this.calculateLinearDelay(index, baseDelay);
                
                case 'wave':
                    return this.calculateWaveDelay(index, baseDelay);
                
                case 'center-out':
                    return this.calculateCenterOutDelay(index, baseDelay, totalCount);
                
                case 'custom':
                    // Check for custom delay on element
                    if (element && element.getAttribute) {
                        const customDelay = parseInt(element.getAttribute('data-stagger-custom-delay'));
                        return !isNaN(customDelay) ? customDelay : this.calculateLinearDelay(index, baseDelay);
                    }
                    return this.calculateLinearDelay(index, baseDelay);
                
                default:
                    this._log(`Unknown stagger pattern: ${pattern}, using linear`);
                    return this.calculateLinearDelay(index, baseDelay);
            }
        } catch (error) {
            this._handleError(error, 'DELAY_CALCULATION_ERROR', element);
            // Fallback to simple linear delay
            return (index || 0) * (baseDelay || this.defaultStaggerDelay);
        }
    }

    /**
     * Calculate linear stagger delay (sequential)
     * @param {number} index - Element index
     * @param {number} baseDelay - Base delay value
     * @returns {number} Calculated delay
     */
    calculateLinearDelay(index, baseDelay) {
        return index * baseDelay;
    }

    /**
     * Calculate wave stagger delay (alternating)
     * @param {number} index - Element index
     * @param {number} baseDelay - Base delay value
     * @returns {number} Calculated delay
     */
    calculateWaveDelay(index, baseDelay) {
        // Alternating pattern: even indices get normal delay, odd get slightly longer
        const multiplier = index % 2 === 0 ? 1 : 1.3;
        return Math.floor(index * baseDelay * multiplier);
    }

    /**
     * Calculate center-out stagger delay (radiate from center)
     * @param {number} index - Element index
     * @param {number} baseDelay - Base delay value
     * @param {number} totalCount - Total number of elements
     * @returns {number} Calculated delay
     */
    calculateCenterOutDelay(index, baseDelay, totalCount) {
        const center = Math.floor(totalCount / 2);
        const distanceFromCenter = Math.abs(index - center);
        return distanceFromCenter * baseDelay;
    }

    /**
     * Apply linear stagger pattern to children
     * @param {Array<HTMLElement>} children - Child elements
     * @param {number} baseDelay - Base delay value
     */
    applyLinearStagger(children, baseDelay) {
        children.forEach((child, index) => {
            const delay = this.calculateLinearDelay(index, baseDelay);
            this.applyDelayToElement(child, delay, index);
        });
    }

    /**
     * Apply wave stagger pattern to children
     * @param {Array<HTMLElement>} children - Child elements
     * @param {number} baseDelay - Base delay value
     */
    applyWaveStagger(children, baseDelay) {
        children.forEach((child, index) => {
            const delay = this.calculateWaveDelay(index, baseDelay);
            this.applyDelayToElement(child, delay, index);
        });
    }

    /**
     * Apply center-out stagger pattern to children
     * @param {Array<HTMLElement>} children - Child elements
     * @param {number} baseDelay - Base delay value
     */
    applyCenterOutStagger(children, baseDelay) {
        const totalCount = children.length;
        children.forEach((child, index) => {
            const delay = this.calculateCenterOutDelay(index, baseDelay, totalCount);
            this.applyDelayToElement(child, delay, index);
        });
    }

    /**
     * Apply stagger delays to all children in a container
     * @param {HTMLElement} container - Container element
     * @param {Array<HTMLElement>} children - Child elements
     */
    applyStaggerDelays(container, children) {
        try {
            const containerData = this.staggerContainers.get(container);
            if (!containerData) {
                this._log('Container data not found, cannot apply stagger delays', container);
                return;
            }

            if (!children || children.length === 0) {
                this._log('No children to apply stagger delays to', container);
                return;
            }

            const { config } = containerData;
            const { delay, pattern, direction } = config;

            // Reverse children if direction is backward
            const orderedChildren = direction === 'backward' ? [...children].reverse() : children;

            // Apply pattern-specific delays
            switch (pattern) {
                case 'linear':
                    this.applyLinearStagger(orderedChildren, delay);
                    break;
                
                case 'wave':
                    this.applyWaveStagger(orderedChildren, delay);
                    break;
                
                case 'center-out':
                    this.applyCenterOutStagger(orderedChildren, delay);
                    break;
                
                case 'custom':
                    // Apply custom delays from element attributes
                    orderedChildren.forEach((child, index) => {
                        try {
                            const customDelay = this.calculateStaggerDelay(
                                child, index, 'custom', delay, orderedChildren.length
                            );
                            this.applyDelayToElement(child, customDelay, index);
                        } catch (error) {
                            this._handleError(error, 'CUSTOM_DELAY_APPLICATION_ERROR', child);
                        }
                    });
                    break;
                
                default:
                    this._log(`Unknown pattern: ${pattern}, using linear`);
                    this.applyLinearStagger(orderedChildren, delay);
            }

            // Mark as applied
            containerData.applied = true;
            this._log(`Applied ${pattern} stagger to ${orderedChildren.length} children`);
        } catch (error) {
            this._handleError(error, 'APPLY_STAGGER_DELAYS_ERROR', container);
        }
    }

    /**
     * Apply delay to a specific element
     * @param {HTMLElement} element - Element to apply delay to
     * @param {number} delay - Delay in milliseconds
     * @param {number} index - Element index in sequence
     */
    applyDelayToElement(element, delay, index) {
        try {
            if (!element || !element.setAttribute) {
                throw new Error('Invalid element');
            }
            
            // Validate delay
            const validDelay = typeof delay === 'number' && !isNaN(delay) ? delay : 0;
            const validIndex = typeof index === 'number' && !isNaN(index) ? index : 0;
            
            // Store stagger information on the element
            element.setAttribute('data-stagger-delay', validDelay);
            element.setAttribute('data-stagger-index', validIndex);

            // If element already has a custom delay, add stagger delay to it
            const existingDelay = parseInt(element.getAttribute('data-animation-delay')) || 0;
            const totalDelay = existingDelay + validDelay;
            
            // Update the animation delay
            element.setAttribute('data-animation-delay', totalDelay);
            
            this._log(`Applied delay ${validDelay}ms to element at index ${validIndex}`);
        } catch (error) {
            this._handleError(error, 'APPLY_DELAY_TO_ELEMENT_ERROR', element);
        }
    }

    /**
     * Update stagger container (for dynamic content)
     * @param {HTMLElement} container - Container to update
     */
    updateStaggerContainer(container) {
        try {
            if (!container) {
                throw new Error('Invalid container element');
            }
            
            if (!this.isStaggerContainer(container)) {
                this._log('Element is not a valid stagger container', container);
                return;
            }

            // Re-detect children
            const children = this.getAnimatedChildren(container);
            
            // Update container data
            const containerData = this.staggerContainers.get(container);
            if (containerData) {
                containerData.children = children;
                containerData.applied = false;
            } else {
                this.registerStaggerContainer(container);
                return;
            }

            // Re-apply stagger delays
            this.applyStaggerDelays(container, children);
            
            this._log('Stagger container updated:', container);
        } catch (error) {
            this._handleError(error, 'UPDATE_CONTAINER_ERROR', container);
        }
    }

    /**
     * Refresh all stagger containers
     */
    refreshAll() {
        try {
            this._log('Refreshing all stagger containers');
            this.staggerContainers.clear();
            this.detectStaggerContainers();
        } catch (error) {
            this._handleError(error, 'REFRESH_ALL_ERROR');
        }
    }
    
    /**
     * Get error statistics
     * @returns {Object} Error statistics
     */
    getErrorStats() {
        return {
            errorCount: this.errorCount,
            lastError: this.lastError
        };
    }

    /**
     * Get stagger information for an element
     * @param {HTMLElement} element - Element to get info for
     * @returns {Object|null} Stagger information or null
     */
    getElementStaggerInfo(element) {
        const delay = element.getAttribute('data-stagger-delay');
        const index = element.getAttribute('data-stagger-index');

        if (delay === null || index === null) {
            return null;
        }

        return {
            delay: parseInt(delay),
            index: parseInt(index)
        };
    }

    /**
     * Remove stagger delays from an element
     * @param {HTMLElement} element - Element to remove delays from
     */
    removeStaggerDelay(element) {
        const staggerDelay = parseInt(element.getAttribute('data-stagger-delay')) || 0;
        const currentDelay = parseInt(element.getAttribute('data-animation-delay')) || 0;
        
        // Remove stagger delay from total delay
        const newDelay = Math.max(0, currentDelay - staggerDelay);
        
        if (newDelay > 0) {
            element.setAttribute('data-animation-delay', newDelay);
        } else {
            element.removeAttribute('data-animation-delay');
        }

        element.removeAttribute('data-stagger-delay');
        element.removeAttribute('data-stagger-index');
    }

    /**
     * Destroy the stagger manager and clean up
     */
    destroy() {
        // Remove stagger delays from all elements
        this.staggerContainers.forEach((data, container) => {
            data.children.forEach(child => {
                this.removeStaggerDelay(child);
            });
        });

        this.staggerContainers.clear();
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = StaggerManager;
}
